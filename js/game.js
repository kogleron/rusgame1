'use strict';

const STATES = {
  MENU: 'MENU',
  PLAYING: 'PLAYING',
  PAUSED: 'PAUSED',
  LEVEL_CLEAR: 'LEVEL_CLEAR',
  SHOP: 'SHOP',
  GAME_OVER: 'GAME_OVER',
  LEADERBOARD: 'LEADERBOARD',
  NAME_ENTRY: 'NAME_ENTRY',
};

class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.input = new InputManager();
    this.state = STATES.MENU;
    this.lastTime = 0;

    // Game state
    this.score = 0;
    this.hiScore = 0;
    this.level = 1;
    this.player = null;
    this.enemyGrid = null;
    this.bullets = [];
    this.shields = [];
    this.shieldsEnabled = true;
    this.bonusShip = null;
    this.bonusShipTimer = 0;
    this.bonusShipInterval = 0;
    this.particles = [];
    this.scorePopups = [];
    this.powerups = [];
    this.powerupTimer = 0;
    this.powerupInterval = 0;
    this.bombBlast = null;
    this.coins = [];
    this.coinCount = 0;
    this.mines = [];

    // Combo
    this.comboCount = 0;
    this.comboTimer = 0;
    this.comboBanner = null;

    // Difficulty (0=Easy, 1=Normal, 2=Hard)
    this.difficultyMode = 1;

    // Menu background selection (-1 = random, 0..N-1 = specific theme)
    this.menuBgTheme = -1;

    // Skins
    this.activeSkin = 'DEFAULT';
    this.ownedSkins = new Set(['DEFAULT']);
    this.shopSelectedIdx = 0;

    // Upgrades
    this.upgradeDoubleGun = false;

    // Cheat codes
    this.cheatBuffer = '';
    this.cheatLevel = 0;

    // Boss rotation queue (shuffled, no repeats until all seen)
    this.bossQueue = [];
    this.currentBossType = null;

    // UI state
    this.bossAnnounce = 0;
    this.stars = UI.createStars();
    this.levelClearTimer = 0;
    this.levelClearDelay = 2500;

    // Name entry state
    this.enteredName = '';
    this.cursorBlink = true;
    this.cursorTimer = 0;
    this.nameEntryScore = 0;
    this.nameEntryLevel = 0;

    // Load hi score
    const scores = UI.loadScores();
    if (scores.length > 0) this.hiScore = scores[0].score;

    Background.init();
  }

  start() {
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this._loop(t));
  }

  _loop(timestamp) {
    let dt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;
    // Cap dt to prevent huge jumps when tab is in background
    if (dt > 0.05) dt = 0.05;

    this._update(dt);
    this._draw();
    this.input.flush();

    requestAnimationFrame((t) => this._loop(t));
  }

  // ─── State transitions ───────────────────────────────────────────────────────

  _shuffleBossQueue() {
    const bosses = ['fortress', 'dreadnought', 'hunter', 'queen'];
    for (let i = bosses.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bosses[i], bosses[j]] = [bosses[j], bosses[i]];
    }
    this.bossQueue = bosses;
  }

  _nextBossType() {
    if (this.bossQueue.length === 0) this._shuffleBossQueue();
    return this.bossQueue.pop();
  }

  _startGame(startLevel = 1) {
    this.score = 0;
    this.level = startLevel;
    this.coinCount = 0;
    this.upgradeDoubleGun = false;
    this.comboCount = 0;
    this.comboTimer = 0;
    this.comboBanner = null;
    this.bossQueue = [];
    if (this.menuBgTheme >= 0) {
      Background.setTheme(this.menuBgTheme);
      this._startLevel(true);   // skip auto-cycle — theme already set
    } else {
      this._startLevel();
    }
    this.state = STATES.PLAYING;
  }

  _startLevel(skipBgCycle = false) {
    if (!skipBgCycle) Background.cycleTheme();
    this.player = new Player();
    this.player.upgradeDoubleGun = this.upgradeDoubleGun;
    const isBossLevel = this.level % 3 === 0;
    if (isBossLevel) {
      this.currentBossType = this._nextBossType();
      if (this.currentBossType === 'fortress') {
        this.enemyGrid = new FortressGrid(this.level, this.difficultyMode);
      } else if (this.currentBossType === 'dreadnought') {
        this.enemyGrid = new DreadnoughtGrid(this.level, this.difficultyMode);
      } else if (this.currentBossType === 'hunter') {
        this.enemyGrid = new HunterGrid(this.level, this.difficultyMode);
      } else {
        this.enemyGrid = new SwarmQueenGrid(this.level, this.difficultyMode);
      }
    } else {
      this.currentBossType = null;
      this.enemyGrid = new EnemyGrid(this.level, this.difficultyMode);
    }
    this.bossAnnounce = isBossLevel ? 3000 : 0;
    this.bullets = [];
    this.particles = [];
    this.scorePopups = [];
    this.powerups = [];
    this.powerupTimer = 0;
    this.powerupInterval = this._newPowerupInterval();
    this.bombBlast = null;
    this.coins = [];
    this.mines = [];
    this.comboCount = 0;
    this.comboTimer = 0;
    this.bonusShip = null;
    this._resetBonusTimer();
    this._createShields();
  }

  _createShields() {
    this.shields = [];
    if (!this.shieldsEnabled) return;
    const spacing = CONFIG.WIDTH / (CONFIG.SHIELD_COUNT + 1);
    for (let i = 0; i < CONFIG.SHIELD_COUNT; i++) {
      const x = spacing * (i + 1);
      this.shields.push(new Shield(x, CONFIG.SHIELD_Y));
    }
  }

  _triggerBomb() {
    const cx = this.player.x;
    const cy = this.player.y;
    const r = CONFIG.BOMB_RADIUS;
    const r2 = r * r;

    for (const enemy of this.enemyGrid.alive) {
      const dx = enemy.x - cx;
      const dy = enemy.y - cy;
      if (dx * dx + dy * dy <= r2) {
        if (enemy.isHunter) {
          enemy.hp -= 5;
          this.particles.push(...spawnParticles(enemy.x, enemy.y, enemy.color, CONFIG.PARTICLE_COUNT_ENEMY * 2));
          if (enemy.hp <= 0) {
            enemy.dead = true;
            this.score += CONFIG.HUNTER_POINTS;
            if (this.score > this.hiScore) this.hiScore = this.score;
            this.scorePopups.push({ x: enemy.x, y: enemy.y, value: CONFIG.HUNTER_POINTS, life: 1200 });
            this._dropHunterRewards(enemy.x, enemy.y);
            this._registerKill();
          } else {
            this.scorePopups.push({ x: enemy.x, y: enemy.y, value: 'BOMB HIT', life: 800, color: '#ff4466' });
          }
        } else if (enemy.isFortressTurret || enemy.isFortressCore) {
          enemy.hp -= 5;
          this.particles.push(...spawnParticles(enemy.x, enemy.y, enemy.color, CONFIG.PARTICLE_COUNT_ENEMY * 2));
          if (enemy.hp <= 0) {
            enemy.dead = true;
            this.score += enemy.points;
            if (this.score > this.hiScore) this.hiScore = this.score;
            this.scorePopups.push({ x: enemy.x, y: enemy.y, value: enemy.points, life: 800 });
            if (enemy.isFortressCore) {
              this._dropFortressRewards(enemy.x, enemy.y);
              this._registerKill();
            } else {
              this.coins.push(new Coin(enemy.x, enemy.y));
            }
          } else {
            this.scorePopups.push({ x: enemy.x, y: enemy.y, value: 'BOMB HIT', life: 800, color: '#aabbcc' });
          }
        } else if (enemy.isDreadnought) {
          enemy.hp -= 5;
          this.particles.push(...spawnParticles(enemy.x, enemy.y, '#66ddff', CONFIG.PARTICLE_COUNT_ENEMY * 2));
          if (enemy.hp <= 0) {
            enemy.dead = true;
            this.score += CONFIG.DREADNOUGHT_POINTS;
            if (this.score > this.hiScore) this.hiScore = this.score;
            this.scorePopups.push({ x: enemy.x, y: enemy.y, value: CONFIG.DREADNOUGHT_POINTS, life: 1500 });
            this._dropDreadnoughtRewards(enemy.x, enemy.y);
            this._registerKill();
          } else {
            this.scorePopups.push({ x: enemy.x, y: enemy.y, value: 'BOMB HIT', life: 800, color: '#66ddff' });
          }
        } else if (enemy.isQueen) {
          enemy.hp -= 5;
          this.particles.push(...spawnParticles(enemy.x, enemy.y, enemy.color, CONFIG.PARTICLE_COUNT_ENEMY * 2));
          if (enemy.hp <= 0) {
            enemy.dead = true;
            this.score += enemy.points;
            if (this.score > this.hiScore) this.hiScore = this.score;
            this.scorePopups.push({ x: enemy.x, y: enemy.y, value: enemy.points, life: 1200 });
            this._dropQueenRewards(enemy.x, enemy.y);
            this._registerKill();
          } else {
            this.scorePopups.push({ x: enemy.x, y: enemy.y, value: 'BOMB HIT', life: 800, color: '#ff88ff' });
          }
        } else {
          enemy.dead = true;
          this.score += enemy.points;
          if (this.score > this.hiScore) this.hiScore = this.score;
          this.particles.push(...spawnParticles(enemy.x, enemy.y, enemy.color, CONFIG.PARTICLE_COUNT_ENEMY));
          this.scorePopups.push({ x: enemy.x, y: enemy.y, value: enemy.points, life: 800 });
          if (Math.random() < CONFIG.COIN_DROP_CHANCE) {
            this.coins.push(new Coin(enemy.x, enemy.y));
          }
        }
      }
    }

    // Destroy enemy bullets in radius
    for (const b of this.bullets) {
      if (!b.isPlayer) {
        const dx = b.x - cx;
        const dy = (b.top + b.bottom) / 2 - cy;
        if (dx * dx + dy * dy <= r2) b.dead = true;
      }
    }

    // Destroy mines in radius
    for (const m of this.mines) {
      const mx = m.x - cx, my = m.y - cy;
      if (mx*mx + my*my <= r2) {
        m.dead = true;
        this.particles.push(...spawnParticles(m.x, m.y, m.color, 4));
      }
    }

    this.bombBlast = { cx, cy, timer: 0 };
  }

  _dropQueenRewards(x, y) {
    for (let i = -1; i <= 1; i++) this.coins.push(new Coin(x + i * 22, y));
    this.powerups.push(new PowerUp(x));
  }

  _dropDreadnoughtRewards(x, y) {
    for (let i = -2; i <= 2; i++) this.coins.push(new Coin(x + i * 18, y));
    this.powerups.push(new PowerUp(x - 20));
    this.powerups.push(new PowerUp(x + 20));
  }

  _dropFortressRewards(x, y) {
    for (let i = -2; i <= 2; i++) this.coins.push(new Coin(x + i * 18, y));
    this.powerups.push(new PowerUp(x - 20));
    this.powerups.push(new PowerUp(x + 20));
  }

  _dropHunterRewards(x, y) {
    for (let i = -1; i <= 1; i++) this.coins.push(new Coin(x + i * 22, y));
    this.powerups.push(new PowerUp(x));
  }

  _newPowerupInterval() {
    return CONFIG.POWERUP_SPAWN_INTERVAL_MIN +
      Math.random() * (CONFIG.POWERUP_SPAWN_INTERVAL_MAX - CONFIG.POWERUP_SPAWN_INTERVAL_MIN);
  }

  _resetBonusTimer() {
    this.bonusShipTimer = 0;
    this.bonusShipInterval = CONFIG.BONUS_SHIP_INTERVAL_MIN +
      Math.random() * (CONFIG.BONUS_SHIP_INTERVAL_MAX - CONFIG.BONUS_SHIP_INTERVAL_MIN);
  }

  _registerKill() {
    this.comboCount++;
    this.comboTimer = 0;
  }

  _flushCombo() {
    if (this.comboCount >= 2) {
      const coins = Math.floor(this.comboCount / 2);
      this.coinCount += coins;
      this.comboBanner = { count: this.comboCount, coins, life: 2200, totalLife: 2200 };
    }
    this.comboCount = 0;
    this.comboTimer = 0;
  }

  _triggerGameOver() {
    this.state = STATES.GAME_OVER;
    this.nameEntryScore = this.score;
    this.nameEntryLevel = this.level;

    if (this.score > this.hiScore) this.hiScore = this.score;

    if (UI.isHighScore(this.score) && this.score > 0) {
      this.state = STATES.NAME_ENTRY;
      this.enteredName = '';
    }
  }

  _submitName() {
    const name = this.enteredName.padEnd(3, 'A');
    UI.addScore(name, this.nameEntryScore, this.nameEntryLevel);
    this.state = STATES.LEADERBOARD;
  }

  // ─── Update ───────────────────────────────────────────────────────────────────

  _update(dt) {
    Background.update(dt);
    switch (this.state) {
      case STATES.MENU:       this._updateMenu(dt);      break;
      case STATES.PLAYING:    this._updatePlaying(dt);   break;
      case STATES.PAUSED:     this._updatePaused();      break;
      case STATES.LEVEL_CLEAR: this._updateLevelClear(dt); break;
      case STATES.SHOP:        this._updateShop();         break;
      case STATES.GAME_OVER:  this._updateGameOver();    break;
      case STATES.NAME_ENTRY: this._updateNameEntry(dt); break;
      case STATES.LEADERBOARD: this._updateLeaderboard(); break;
    }
  }

  _updateMenu(dt) {
    if (this.input.isJustPressed('ArrowLeft') || this.input.isJustPressed('KeyA')) {
      this.difficultyMode = (this.difficultyMode - 1 + 3) % 3;
    }
    if (this.input.isJustPressed('ArrowRight') || this.input.isJustPressed('KeyD')) {
      this.difficultyMode = (this.difficultyMode + 1) % 3;
    }

    // Background theme cycling: -1 (RANDOM) + 0..N-1 (specific themes)
    const bgCount = Background.getThemeCount();
    if (this.input.isJustPressed('ArrowUp') || this.input.isJustPressed('KeyW')) {
      this.menuBgTheme = this.menuBgTheme <= -1 ? bgCount - 1 : this.menuBgTheme - 1;
    }
    if (this.input.isJustPressed('ArrowDown') || this.input.isJustPressed('KeyS')) {
      this.menuBgTheme = this.menuBgTheme >= bgCount - 1 ? -1 : this.menuBgTheme + 1;
    }

    // Shields toggle
    if (this.input.isJustPressed('Tab')) {
      this.shieldsEnabled = !this.shieldsEnabled;
    }

    // Cheat code input (track letters A-Z and digits 1-9)
    for (let c = 65; c <= 90; c++) {
      if (this.input.isJustPressed('Key' + String.fromCharCode(c))) {
        this.cheatBuffer = (this.cheatBuffer + String.fromCharCode(c)).slice(-8);
      }
    }
    for (let d = 1; d <= 9; d++) {
      if (this.input.isJustPressed('Digit' + d)) {
        this.cheatBuffer = (this.cheatBuffer + d).slice(-8);
      }
    }
    // Pattern: BOSS1–BOSS9 → start at level 2, 4, 6, ..., 18
    const bossMatch = this.cheatBuffer.match(/BOSS([1-9])$/);
    if (bossMatch) {
      this.cheatLevel = parseInt(bossMatch[1]) * 2;
      this.cheatBuffer = '';
    }
    if (this.cheatBuffer.endsWith('HUNT')) {
      this.cheatLevel = 5;
      this.cheatBuffer = '';
    }

    if (this.input.isEnter()) {
      const level = this.cheatLevel > 0 ? this.cheatLevel : 1;
      this.cheatLevel = 0;
      this.cheatBuffer = '';
      this._startGame(level);
    }
  }

  _updatePaused() {
    if (this.input.isPause()) {
      this.state = STATES.PLAYING;
    }
  }

  _updateGameOver() {
    if (this.input.isEnter()) {
      this.state = STATES.LEADERBOARD;
    }
  }

  _updateLeaderboard() {
    if (this.input.isEnter()) {
      this.state = STATES.MENU;
    }
  }

  _updateLevelClear(dt) {
    this.levelClearTimer += dt * 1000;
    // Update particles during transition
    this._updateParticles(dt);

    if (this.levelClearTimer >= this.levelClearDelay) {
      this.levelClearTimer = 0;
      this.shopSelectedIdx = 0;
      this.state = STATES.SHOP;
    }
  }

  _updateShop() {
    const order = CONFIG.SKIN_ORDER;
    const totalItems = order.length + CONFIG.SHOP_UPGRADES.length;

    if (this.input.isJustPressed('ArrowLeft') || this.input.isJustPressed('KeyA')) {
      this.shopSelectedIdx = (this.shopSelectedIdx - 1 + totalItems) % totalItems;
    }
    if (this.input.isJustPressed('ArrowRight') || this.input.isJustPressed('KeyD')) {
      this.shopSelectedIdx = (this.shopSelectedIdx + 1) % totalItems;
    }

    if (this.input.isEnter()) {
      if (this.shopSelectedIdx < order.length) {
        // Skin purchase/equip
        const skinKey = order[this.shopSelectedIdx];
        const cfg = CONFIG.SKINS[skinKey];
        if (this.ownedSkins.has(skinKey)) {
          this.activeSkin = skinKey;
        } else if (this.coinCount >= cfg.price) {
          this.coinCount -= cfg.price;
          this.ownedSkins.add(skinKey);
          this.activeSkin = skinKey;
        }
      } else {
        // Upgrade purchase
        const upg = CONFIG.SHOP_UPGRADES[this.shopSelectedIdx - order.length];
        if (upg.key === 'DOUBLE_GUN' && !this.upgradeDoubleGun && this.coinCount >= upg.price) {
          this.coinCount -= upg.price;
          this.upgradeDoubleGun = true;
        }
      }
    }

    if (this.input.isJustPressed('Space') || this.input.isJustPressed('Escape')) {
      this.level++;
      this._startLevel();
      this.state = STATES.PLAYING;
    }
  }

  _updateNameEntry(dt) {
    // Cursor blink
    this.cursorTimer += dt * 1000;
    if (this.cursorTimer >= 500) {
      this.cursorTimer = 0;
      this.cursorBlink = !this.cursorBlink;
    }

    // Letter input
    for (let code = 65; code <= 90; code++) {
      const key = 'Key' + String.fromCharCode(code);
      if (this.input.isJustPressed(key) && this.enteredName.length < 3) {
        this.enteredName += String.fromCharCode(code);
      }
    }

    // Backspace
    if (this.input.isJustPressed('Backspace') && this.enteredName.length > 0) {
      this.enteredName = this.enteredName.slice(0, -1);
    }

    // Submit
    if (this.input.isEnter() && this.enteredName.length === 3) {
      this._submitName();
    }
    if (this.input.isEnter() && this.enteredName.length === 0) {
      // Skip with default name
      this.enteredName = 'AAA';
      this._submitName();
    }
  }

  _updatePlaying(dt) {
    // Pause
    if (this.input.isPause()) {
      this.state = STATES.PAUSED;
      return;
    }

    // Player
    this.player.update(dt, this.input);
    if (this.input.isShoot()) {
      this.bullets.push(...this.player.tryShoot());
    }
    if (this.input.isBomb() && this.player.tryBomb()) {
      this._triggerBomb();
    }

    // Boss announce countdown
    if (this.bossAnnounce > 0) this.bossAnnounce -= dt * 1000;

    // Enemy grid
    const enemyBullet = this.enemyGrid.update(dt, this.player ? this.player.x : CONFIG.WIDTH / 2);
    if (enemyBullet) this.bullets.push(enemyBullet);
    if (this.enemyGrid._pendingMines?.length > 0) {
      this.mines.push(...this.enemyGrid._pendingMines);
      this.enemyGrid._pendingMines = [];
    }

    // Dreadnought laser damage
    const dn = this.enemyGrid.dreadnought;
    if (dn?.laser?.firing && this.player) {
      const lx = dn.laser.x;
      const hw = CONFIG.DREADNOUGHT_LASER_WIDTH / 2;
      if (this.player.x > lx - hw && this.player.x < lx + hw) {
        const wasHit = this.player.hit();
        if (wasHit) {
          this.particles.push(...spawnParticles(this.player.x, this.player.y, CONFIG.PLAYER_COLOR, 6));
        }
      }
    }

    // Bullets
    for (const b of this.bullets) b.update(dt, this.player?.x, this.player?.y);
    this.bullets = this.bullets.filter(b => !b.dead);

    // Mines
    for (const m of this.mines) m.update(dt);
    this.mines = this.mines.filter(m => !m.dead);

    // Bonus ship timer
    this.bonusShipTimer += dt * 1000;
    if (!this.bonusShip && this.bonusShipTimer >= this.bonusShipInterval) {
      this.bonusShip = new BonusShip();
      this._resetBonusTimer();
    }
    if (this.bonusShip) {
      this.bonusShip.update(dt);
      if (this.bonusShip.dead) this.bonusShip = null;
    }

    // Particles & score popups
    this._updateParticles(dt);
    this._updateScorePopups(dt);

    // Bomb blast animation
    if (this.bombBlast) {
      this.bombBlast.timer += dt * 1000;
      if (this.bombBlast.timer >= CONFIG.BOMB_BLAST_DURATION) this.bombBlast = null;
    }

    // Coins
    for (const c of this.coins) c.update(dt);
    this.coins = this.coins.filter(c => !c.dead);

    // Power-ups
    this.powerupTimer += dt * 1000;
    if (this.powerupTimer >= this.powerupInterval) {
      this.powerupTimer = 0;
      this.powerupInterval = this._newPowerupInterval();
      this.powerups.push(new PowerUp(40 + Math.random() * (CONFIG.WIDTH - 80)));
    }
    for (const pu of this.powerups) pu.update(dt);
    this.powerups = this.powerups.filter(pu => !pu.dead);

    // Collisions
    this._checkCollisions();

    // Combo timer
    if (this.comboCount > 0) {
      this.comboTimer += dt * 1000;
      if (this.comboTimer >= CONFIG.COMBO_TIMEOUT) {
        this._flushCombo();
      }
    }
    if (this.comboBanner) {
      this.comboBanner.life -= dt * 1000;
      if (this.comboBanner.life <= 0) this.comboBanner = null;
    }

    // Win condition
    if (this.enemyGrid.count === 0) {
      this._flushCombo();
      this.state = STATES.LEVEL_CLEAR;
      this.levelClearTimer = 0;
      return;
    }

    // Enemies reached bottom or player
    if (this.enemyGrid.hasReachedBottom()) {
      this._triggerGameOver();
      return;
    }

    // Player dead
    if (this.player.dead) {
      this._flushCombo();
      // Spawn particles
      this.particles.push(...spawnParticles(
        this.player.x, this.player.y, CONFIG.PLAYER_COLOR, CONFIG.PARTICLE_COUNT_PLAYER
      ));
      this._triggerGameOver();
    }
  }

  _updateParticles(dt) {
    for (const p of this.particles) p.update(dt);
    this.particles = this.particles.filter(p => !p.dead);
  }

  _updateScorePopups(dt) {
    for (const sp of this.scorePopups) {
      sp.y -= 40 * dt;
      sp.life -= dt * 1000;
    }
    this.scorePopups = this.scorePopups.filter(sp => sp.life > 0);
  }

  // ─── Collision Detection ──────────────────────────────────────────────────────

  _aabb(a, b) {
    return a.left < b.right && a.right > b.left &&
           a.top < b.bottom && a.bottom > b.top;
  }

  _checkCollisions() {
    const playerBullets = this.bullets.filter(b => b.isPlayer);
    const enemyBullets = this.bullets.filter(b => !b.isPlayer);

    // Player bullets vs enemies
    for (const bullet of playerBullets) {
      if (bullet.dead) continue;

      // vs enemies
      for (const enemy of this.enemyGrid.alive) {
        if (bullet.dead) break;
        if (this._aabb(bullet, enemy)) {
          if (enemy.isHunter) {
            bullet.dead = true;
            enemy.hp--;
            this.particles.push(...spawnParticles(enemy.x, enemy.y, enemy.color, CONFIG.PARTICLE_COUNT_ENEMY));
            if (enemy.hp <= 0) {
              enemy.dead = true;
              this.score += CONFIG.HUNTER_POINTS;
              if (this.score > this.hiScore) this.hiScore = this.score;
              this.scorePopups.push({ x: enemy.x, y: enemy.y, value: CONFIG.HUNTER_POINTS, life: 1200 });
              this._dropHunterRewards(enemy.x, enemy.y);
              this._registerKill();
            } else {
              this.scorePopups.push({ x: bullet.x, y: bullet.y, value: 'HIT', life: 500, color: '#ff4466' });
            }
          } else if (enemy.isFortressTurret) {
            bullet.dead = true;
            enemy.hp--;
            this.particles.push(...spawnParticles(enemy.x, enemy.y, enemy.color, CONFIG.PARTICLE_COUNT_ENEMY));
            if (enemy.hp <= 0) {
              enemy.dead = true;
              this.score += CONFIG.FORTRESS_TURRET_POINTS;
              if (this.score > this.hiScore) this.hiScore = this.score;
              this.coins.push(new Coin(enemy.x, enemy.y));
              this.scorePopups.push({ x: enemy.x, y: enemy.y, value: CONFIG.FORTRESS_TURRET_POINTS, life: 800 });
            } else {
              this.scorePopups.push({ x: bullet.x, y: bullet.y, value: 'HIT', life: 400, color: '#aabbcc' });
            }
          } else if (enemy.isFortressCore) {
            bullet.dead = true;
            enemy.hp--;
            this.particles.push(...spawnParticles(enemy.x, enemy.y, enemy.color, CONFIG.PARTICLE_COUNT_ENEMY));
            if (enemy.hp <= 0) {
              enemy.dead = true;
              this.score += CONFIG.FORTRESS_POINTS;
              if (this.score > this.hiScore) this.hiScore = this.score;
              this.scorePopups.push({ x: enemy.x, y: enemy.y, value: CONFIG.FORTRESS_POINTS, life: 1500 });
              this._dropFortressRewards(enemy.x, enemy.y);
              this._registerKill();
            } else {
              this.scorePopups.push({ x: bullet.x, y: bullet.y, value: 'HIT', life: 500, color: '#ffaa44' });
            }
          } else if (enemy.isDreadnought) {
            bullet.dead = true;
            enemy.hp--;
            this.particles.push(...spawnParticles(enemy.x, enemy.y, '#66ddff', CONFIG.PARTICLE_COUNT_ENEMY));
            if (enemy.hp <= 0) {
              enemy.dead = true;
              this.score += CONFIG.DREADNOUGHT_POINTS;
              if (this.score > this.hiScore) this.hiScore = this.score;
              this.scorePopups.push({ x: enemy.x, y: enemy.y, value: CONFIG.DREADNOUGHT_POINTS, life: 1500 });
              this._dropDreadnoughtRewards(enemy.x, enemy.y);
              this._registerKill();
            } else {
              this.scorePopups.push({ x: bullet.x, y: bullet.y, value: 'HIT', life: 500, color: '#66ddff' });
            }
          } else if (enemy.isQueen) {
            bullet.dead = true;  // queen surface stops all bullets
            if (enemy.vulnerable) {
              enemy.hp--;
              this.particles.push(...spawnParticles(enemy.x, enemy.y, enemy.color, CONFIG.PARTICLE_COUNT_ENEMY));
              if (enemy.hp <= 0) {
                enemy.dead = true;
                this.score += enemy.points;
                if (this.score > this.hiScore) this.hiScore = this.score;
                this.scorePopups.push({ x: enemy.x, y: enemy.y, value: enemy.points, life: 1200 });
                this._dropQueenRewards(enemy.x, enemy.y);
                this._registerKill();
              } else {
                this.scorePopups.push({ x: enemy.x, y: enemy.y, value: 'HIT', life: 600, color: '#ff88ff' });
              }
            }
          } else {
            if (!bullet.piercing) bullet.dead = true;
            enemy.dead = true;
            this.score += enemy.points;
            if (this.score > this.hiScore) this.hiScore = this.score;
            this.particles.push(...spawnParticles(enemy.x, enemy.y, enemy.color, CONFIG.PARTICLE_COUNT_ENEMY));
            this.scorePopups.push({ x: enemy.x, y: enemy.y, value: enemy.points, life: 800 });
            if (Math.random() < CONFIG.COIN_DROP_CHANCE) {
              this.coins.push(new Coin(enemy.x, enemy.y));
            }
            this._registerKill();
          }
        }
      }

      if (bullet.dead) continue;

      // vs bonus ship
      if (this.bonusShip && this._aabb(bullet, this.bonusShip)) {
        bullet.dead = true;
        const pts = this.bonusShip.points;
        this.score += pts;
        if (this.score > this.hiScore) this.hiScore = this.score;
        this.particles.push(...spawnParticles(this.bonusShip.x, this.bonusShip.y, CONFIG.BONUS_SHIP_COLOR, 12));
        this.scorePopups.push({ x: this.bonusShip.x, y: this.bonusShip.y, value: pts, life: 1200 });
        this.bonusShip.dead = true;
        this.bonusShip = null;
        this._registerKill();
        continue;
      }

      // vs shields
      for (const shield of this.shields) {
        if (shield.checkBulletHit(bullet)) {
          bullet.dead = true;
          break;
        }
      }

      // vs mines
      if (!bullet.dead) {
        for (const mine of this.mines) {
          if (!mine.dead && this._aabb(bullet, mine)) {
            bullet.dead = true;
            mine.dead = true;
            this.particles.push(...spawnParticles(mine.x, mine.y, mine.color, 5));
            break;
          }
        }
      }
    }

    // Enemy bullets vs player
    for (const bullet of enemyBullets) {
      if (bullet.dead) continue;

      if (this._aabb(bullet, this.player)) {
        bullet.dead = true;
        const wasHit = this.player.hit();
        if (wasHit) {
          this.particles.push(...spawnParticles(this.player.x, this.player.y, CONFIG.PLAYER_COLOR, 6));
        }
        continue;
      }

      // vs shields
      for (const shield of this.shields) {
        if (shield.checkBulletHit(bullet)) {
          bullet.dead = true;
          break;
        }
      }
    }

    // Mines vs player
    for (const mine of this.mines) {
      if (!mine.dead && this._aabb(mine, this.player)) {
        mine.dead = true;
        const wasHit = this.player.hit();
        if (wasHit) this.particles.push(...spawnParticles(this.player.x, this.player.y, CONFIG.PLAYER_COLOR, 6));
      }
    }

    // Coins vs player
    for (const coin of this.coins) {
      if (this._aabb(coin, this.player)) {
        coin.dead = true;
        this.coinCount++;
        this.score += CONFIG.COIN_POINTS;
        if (this.score > this.hiScore) this.hiScore = this.score;
        this.scorePopups.push({ x: coin.x, y: coin.y, value: CONFIG.COIN_POINTS, life: 600 });
        if (this.coinCount % CONFIG.COIN_LIFE_BONUS_AT === 0) {
          this.player.lives++;
          this.scorePopups.push({ x: this.player.x, y: this.player.y - 30, value: '1UP', life: 1500, color: '#00ff88' });
        }
      }
    }

    // Power-ups vs player
    for (const pu of this.powerups) {
      if (this._aabb(pu, this.player)) {
        this.player.collectPowerUp(pu.type);
        pu.dead = true;
      }
    }

    // Enemies vs shields (when they overlap)
    for (const enemy of this.enemyGrid.alive) {
      for (const shield of this.shields) {
        if (this._aabb(enemy, shield)) {
          // Erode shield pixels where enemy overlaps
          const relX = Math.floor(enemy.x - shield.left);
          const relY = Math.floor(enemy.bottom - shield.top);
          shield._erode(relX, Math.min(relY, shield.height - 1), 6);
        }
      }
    }
  }

  // ─── Draw ─────────────────────────────────────────────────────────────────────

  _draw() {
    const ctx = this.ctx;
    Background.draw(ctx);

    switch (this.state) {
      case STATES.MENU:
        UI.drawMenu(ctx, this.stars, Date.now(), this.difficultyMode, this.menuBgTheme, this.shieldsEnabled);
        if (this.cheatLevel > 0) {
          const pulse = 0.7 + 0.3 * Math.sin(Date.now() * 0.01);
          UI.text(ctx, `CHEAT: BOSS ${this.cheatLevel / 2}  (LEVEL ${this.cheatLevel})`, CONFIG.WIDTH / 2, CONFIG.HEIGHT - 58, {
            color: '#ff44cc', size: 12, alpha: pulse, shadow: '#440033',
          });
          UI.text(ctx, 'PRESS ENTER TO START', CONFIG.WIDTH / 2, CONFIG.HEIGHT - 38, {
            color: '#ffdd00', size: 9, alpha: pulse,
          });
        }
        break;

      case STATES.PLAYING:
      case STATES.PAUSED:
        UI.drawStars(ctx, this.stars);
        this._drawGame(ctx);
        UI.drawHUD(ctx, this.score, this.player.lives, this.level, this.hiScore,
          this.player.weaponType, this.player.weaponTimer,
          this.player.bombCharge, this.player.bombReady, this.coinCount);
        if (this.state === STATES.PAUSED) UI.drawPause(ctx);
        break;

      case STATES.SHOP:
        UI.drawShop(ctx, this.stars, CONFIG.SKIN_ORDER, this.shopSelectedIdx,
          this.ownedSkins, this.activeSkin, this.coinCount, this.upgradeDoubleGun);
        break;

      case STATES.LEVEL_CLEAR:
        UI.drawStars(ctx, this.stars);
        this._drawGame(ctx);
        UI.drawHUD(ctx, this.score, this.player ? this.player.lives : 0, this.level, this.hiScore,
          this.player ? this.player.weaponType : 'BASIC', this.player ? this.player.weaponTimer : 0,
          this.player ? this.player.bombCharge : 0, this.player ? this.player.bombReady : false, this.coinCount);
        UI.drawLevelClear(ctx, this.level + 1, this.levelClearTimer);
        break;

      case STATES.GAME_OVER:
        UI.drawGameOver(ctx, this.nameEntryScore, this.stars, false, '', false);
        break;

      case STATES.NAME_ENTRY:
        UI.drawGameOver(ctx, this.nameEntryScore, this.stars, true, this.enteredName, this.cursorBlink);
        break;

      case STATES.LEADERBOARD:
        UI.drawLeaderboard(ctx, UI.loadScores(), this.stars);
        break;
    }
  }

  _drawGame(ctx) {
    // Shields
    for (const shield of this.shields) shield.draw(ctx);

    // Dreadnought laser beam (drawn before enemies so it appears behind HUD elements)
    const _dn = this.enemyGrid?.dreadnought;
    if (_dn?.laser) Sprites.dreadnoughtLaser(ctx, _dn);

    // Enemies
    this.enemyGrid.draw(ctx);

    // Bonus ship
    if (this.bonusShip) this.bonusShip.draw(ctx);

    // Coins
    for (const c of this.coins) c.draw(ctx);

    // Power-ups
    for (const pu of this.powerups) pu.draw(ctx);

    // Mines
    for (const m of this.mines) m.draw(ctx);

    // Bomb blast
    if (this.bombBlast) {
      const b = this.bombBlast;
      const p = b.timer / CONFIG.BOMB_BLAST_DURATION;
      const r = CONFIG.BOMB_RADIUS * p;
      ctx.save();
      // Expanding fill
      const grad = ctx.createRadialGradient(b.cx, b.cy, 0, b.cx, b.cy, r);
      grad.addColorStop(0, `rgba(255,100,0,${0.35 * (1 - p)})`);
      grad.addColorStop(0.6, `rgba(255,200,0,${0.2 * (1 - p)})`);
      grad.addColorStop(1, 'rgba(255,200,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, r, 0, Math.PI * 2);
      ctx.fill();
      // Outer ring
      ctx.globalAlpha = (1 - p) * 0.9;
      ctx.strokeStyle = '#ff6600';
      ctx.lineWidth = 4 - p * 3;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, r, 0, Math.PI * 2);
      ctx.stroke();
      // Inner ring
      ctx.globalAlpha = (1 - p) * 0.5;
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.cx, b.cy, r * 0.6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Player
    if (this.player) this.player.draw(ctx, this.activeSkin);

    // Bomb ready aura
    if (this.player && this.player.bombReady) {
      const pulse = (Math.sin(Date.now() * 0.008) + 1) / 2;
      ctx.save();
      ctx.globalAlpha = 0.3 + pulse * 0.5;
      ctx.strokeStyle = '#ff6600';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(this.player.x, this.player.y, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Bullets
    for (const b of this.bullets) b.draw(ctx);

    // Particles
    for (const p of this.particles) p.draw(ctx);

    // Boss announce overlay
    if (this.bossAnnounce > 0) {
      const alpha = Math.min(1, this.bossAnnounce / 600);
      const bt = this.currentBossType;
      const bossName  = bt === 'fortress' ? 'FORTRESS' : bt === 'dreadnought' ? 'DREADNOUGHT' : bt === 'hunter' ? 'HUNTER' : 'SWARM QUEEN';
      const bossColor = bt === 'fortress' ? '#aabbcc'  : bt === 'dreadnought' ? '#66ddff'     : bt === 'hunter' ? '#ff4466' : '#ff88ff';
      UI.text(ctx, 'BOSS BATTLE', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 - 18, {
        color: bt === 'fortress' ? '#8899aa' : bt === 'dreadnought' ? '#00ccff' : bt === 'hunter' ? '#ff2244' : '#ff44cc',
        size: 22, alpha,
        shadow: bt === 'fortress' ? '#112233' : bt === 'dreadnought' ? '#002244' : bt === 'hunter' ? '#330011' : '#660033',
      });
      UI.text(ctx, bossName, CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 + 18, {
        color: bossColor, size: 14, alpha,
      });
    }

    // Score popups
    for (const sp of this.scorePopups) {
      const alpha = Math.min(1, sp.life / 400);
      const label = typeof sp.value === 'string' ? sp.value : '+' + sp.value;
      UI.text(ctx, label, sp.x, sp.y, {
        color: sp.color || '#ffdd00',
        size: 10,
        alpha,
      });
    }

    // Active combo indicator (shown once count reaches 2)
    if (this.comboCount >= 2) {
      const pulse = 0.75 + 0.25 * Math.sin(Date.now() * 0.012);
      UI.text(ctx, `COMBO x${this.comboCount}`, CONFIG.WIDTH / 2, 64, {
        color: '#ff88ff',
        size: 11,
        alpha: pulse,
      });
      // Countdown bar
      const fill = 1 - this.comboTimer / CONFIG.COMBO_TIMEOUT;
      const barW = 90;
      const barX = CONFIG.WIDTH / 2 - barW / 2;
      ctx.fillStyle = '#220022';
      ctx.fillRect(barX, 73, barW, 3);
      ctx.fillStyle = fill > 0.35 ? '#ff88ff' : '#ff4466';
      ctx.fillRect(barX, 73, Math.max(0, barW * fill), 3);
    }

    // Combo end banner
    if (this.comboBanner) {
      const b = this.comboBanner;
      const alpha = Math.min(1, b.life / 500);
      UI.text(ctx, `COMBO x${b.count}`, CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 - 60, {
        color: '#ff88ff',
        size: 20,
        alpha,
        shadow: '#440044',
      });
      UI.text(ctx, `+${b.coins} COINS`, CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 - 28, {
        color: '#ffdd00',
        size: 14,
        alpha,
      });
    }
  }
}
