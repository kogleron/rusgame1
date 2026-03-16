'use strict';

// ─── Bullet ──────────────────────────────────────────────────────────────────
class Bullet {
  constructor(x, y, vx, vy, isPlayer, type = 'BASIC') {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.isPlayer = isPlayer;
    this.type = type;
    this.piercing = (type === 'SUPER_LASER');
    this._centered = (type === 'SPREAD');
    if (type === 'SUPER_LASER') {
      this.width = 6; this.height = 20;
    } else if (type === 'SPREAD') {
      this.width = 3; this.height = 10;
    } else {
      this.width = 4; this.height = isPlayer ? 14 : 12;
    }
    this.dead = false;
  }

  update(dt, playerX, playerY) {
    if (this.homing && playerX != null) {
      const spd = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
      const desiredAngle = Math.atan2(playerX - this.x, (playerY ?? CONFIG.PLAYER_Y) - this.y);
      const currentAngle = Math.atan2(this.vx, this.vy);
      let diff = ((desiredAngle - currentAngle + Math.PI) % (2 * Math.PI) + 2 * Math.PI) % (2 * Math.PI) - Math.PI;
      const turn = Math.sign(diff) * Math.min(Math.abs(diff), CONFIG.HUNTER_MISSILE_TURN_RATE * dt);
      const newAngle = currentAngle + turn;
      this.vx = Math.sin(newAngle) * spd;
      this.vy = Math.cos(newAngle) * spd;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y < -30 || this.y > CONFIG.HEIGHT + 30 ||
        this.x < -30 || this.x > CONFIG.WIDTH + 30) {
      this.dead = true;
    }
  }

  get left()   { return this.x - this.width / 2; }
  get right()  { return this.x + this.width / 2; }
  get top()    { return this._centered ? this.y - this.height / 2 : this.y; }
  get bottom() { return this._centered ? this.y + this.height / 2 : this.y + this.height; }

  draw(ctx) {
    if (!this.isPlayer) {
      if (this.homing) {
        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = '#ff6600';
        ctx.beginPath();
        ctx.arc(this.x, this.y + 6, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.drawImage(Sprites.enemyBullet(), this.x - this.width / 2, this.y);
    } else if (this.type === 'SUPER_LASER') {
      ctx.drawImage(Sprites.superLaserBullet(), this.x - this.width / 2, this.y);
    } else if (this.type === 'SPREAD') {
      const angle = Math.atan2(this.vx, -this.vy);
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(angle);
      ctx.drawImage(Sprites.spreadBullet(), -this.width / 2, -this.height / 2);
      ctx.restore();
    } else {
      ctx.drawImage(Sprites.playerBullet(), this.x - this.width / 2, this.y);
    }
  }
}

// ─── Particle ─────────────────────────────────────────────────────────────────
class Particle {
  constructor(x, y, color) {
    this.x = x;
    this.y = y;
    this.color = color;
    const angle = Math.random() * Math.PI * 2;
    const speed = CONFIG.PARTICLE_SPEED_MIN + Math.random() * (CONFIG.PARTICLE_SPEED_MAX - CONFIG.PARTICLE_SPEED_MIN);
    this.vx = Math.cos(angle) * speed;
    this.vy = Math.sin(angle) * speed;
    this.lifetime = CONFIG.PARTICLE_LIFETIME;
    this.age = 0;
    this.size = 2 + Math.random() * 3;
    this.dead = false;
  }

  update(dt) {
    this.age += dt * 1000;
    if (this.age >= this.lifetime) {
      this.dead = true;
      return;
    }
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.vy += 60 * dt; // slight gravity
  }

  draw(ctx) {
    const alpha = 1 - this.age / this.lifetime;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x - this.size / 2, this.y - this.size / 2, this.size, this.size);
    ctx.globalAlpha = 1;
  }
}

function spawnParticles(x, y, color, count) {
  const particles = [];
  for (let i = 0; i < count; i++) {
    particles.push(new Particle(x, y, color));
  }
  return particles;
}

// ─── Player ───────────────────────────────────────────────────────────────────
class Player {
  constructor() {
    this.width = 32;
    this.height = 24;
    this.x = CONFIG.WIDTH / 2;
    this.y = CONFIG.PLAYER_Y;
    this.lives = CONFIG.PLAYER_LIVES;
    this.shootCooldown = 0;
    this.weaponType = 'BASIC';
    this.weaponTimer = 0;
    this.bombCharge = 0;
    this.bombReady = false;
    this.upgradeDoubleGun = false;
    this.invincible = false;
    this.invincibleTimer = 0;
    this.blinkTimer = 0;
    this.visible = true;
    this.dead = false;
  }

  update(dt, input) {
    // Movement
    if (input.isLeft()) {
      this.x -= CONFIG.PLAYER_SPEED * dt;
    }
    if (input.isRight()) {
      this.x += CONFIG.PLAYER_SPEED * dt;
    }
    this.x = Math.max(this.width / 2, Math.min(CONFIG.WIDTH - this.width / 2, this.x));

    // Shoot cooldown
    if (this.shootCooldown > 0) {
      this.shootCooldown -= dt * 1000;
    }

    // Invincibility blink
    if (this.invincible) {
      this.invincibleTimer -= dt * 1000;
      this.blinkTimer -= dt * 1000;
      if (this.blinkTimer <= 0) {
        this.visible = !this.visible;
        this.blinkTimer = 100;
      }
      if (this.invincibleTimer <= 0) {
        this.invincible = false;
        this.visible = true;
      }
    }

    // Bomb charge
    if (!this.bombReady) {
      this.bombCharge = Math.min(CONFIG.BOMB_CHARGE_TIME, this.bombCharge + dt * 1000);
      if (this.bombCharge >= CONFIG.BOMB_CHARGE_TIME) this.bombReady = true;
    }

    // Weapon timer countdown
    if (this.weaponType !== 'BASIC') {
      this.weaponTimer -= dt * 1000;
      if (this.weaponTimer <= 0) {
        this.weaponType = 'BASIC';
        this.weaponTimer = 0;
      }
    }
  }

  tryShoot() {
    if (this.shootCooldown > 0) return [];
    const wt = CONFIG.WEAPON_TYPES[this.weaponType];
    this.shootCooldown = wt.cooldown;
    const bx = this.x;
    const by = this.y - this.height / 2;
    const speed = CONFIG.PLAYER_BULLET_SPEED;

    if (this.weaponType === 'SUPER_LASER') {
      return [new Bullet(bx, by, 0, -speed * 1.4, true, 'SUPER_LASER')];
    } else if (this.weaponType === 'SPREAD') {
      return [-45, -22, 0, 22, 45].map(deg => {
        const rad = deg * Math.PI / 180;
        return new Bullet(bx, by, Math.sin(rad) * speed, -Math.cos(rad) * speed, true, 'SPREAD');
      });
    }
    if (this.upgradeDoubleGun) {
      return [
        new Bullet(bx - 8, by, 0, -speed, true, 'BASIC'),
        new Bullet(bx + 8, by, 0, -speed, true, 'BASIC'),
      ];
    }
    return [new Bullet(bx, by, 0, -speed, true, 'BASIC')];
  }

  collectPowerUp(type) {
    this.weaponType = type;
    this.weaponTimer = CONFIG.POWERUP_DURATION;
  }

  tryBomb() {
    if (!this.bombReady) return false;
    this.bombReady = false;
    this.bombCharge = 0;
    return true;
  }

  hit() {
    if (this.invincible) return false;
    this.lives--;
    this.invincible = true;
    this.invincibleTimer = CONFIG.PLAYER_INVINCIBILITY_DURATION;
    this.blinkTimer = 100;
    if (this.lives <= 0) {
      this.dead = true;
    }
    return true;
  }

  get left() { return this.x - this.width / 2; }
  get right() { return this.x + this.width / 2; }
  get top() { return this.y - this.height / 2; }
  get bottom() { return this.y + this.height / 2; }

  draw(ctx, skin = 'DEFAULT') {
    if (!this.visible) return;
    ctx.drawImage(Sprites.playerSkin(skin), this.left, this.top);
  }
}

// ─── Enemy ────────────────────────────────────────────────────────────────────
class Enemy {
  constructor(col, row, type, gridX, gridY) {
    this.col = col;
    this.row = row;
    this.type = type; // 'A', 'B', 'C'
    this.gridX = gridX; // position within grid
    this.gridY = gridY;
    this.dead = false;
    this.frame = 0;

    const typeData = CONFIG.ENEMY_TYPES[type];
    this.width = typeData.width;
    this.height = typeData.height;
    this.points = typeData.points;
    this.color = typeData.color;
  }

  // World position comes from the grid
  get x() { return this.gridX; }
  get y() { return this.gridY; }
  get left() { return this.x - this.width / 2; }
  get right() { return this.x + this.width / 2; }
  get top() { return this.y - this.height / 2; }
  get bottom() { return this.y + this.height / 2; }

  draw(ctx) {
    let sprite;
    switch (this.type) {
      case 'A': sprite = Sprites.enemyA(this.frame); break;
      case 'B': sprite = Sprites.enemyB(this.frame); break;
      case 'C': sprite = Sprites.enemyC(this.frame); break;
    }
    ctx.drawImage(sprite, this.left, this.top);
  }
}

// ─── Formation templates (11 cols × 5 rows, 1 = enemy present) ───────────────
const ENEMY_FORMATIONS = [
  // Classic rectangle
  [[1,1,1,1,1,1,1,1,1,1,1],
   [1,1,1,1,1,1,1,1,1,1,1],
   [1,1,1,1,1,1,1,1,1,1,1],
   [1,1,1,1,1,1,1,1,1,1,1],
   [1,1,1,1,1,1,1,1,1,1,1]],

  // Diamond
  [[0,0,0,0,1,1,1,0,0,0,0],
   [0,0,1,1,1,1,1,1,1,0,0],
   [0,1,1,1,1,1,1,1,1,1,0],
   [0,0,1,1,1,1,1,1,1,0,0],
   [0,0,0,0,1,1,1,0,0,0,0]],

  // Pyramid (wide top)
  [[1,1,1,1,1,1,1,1,1,1,1],
   [0,1,1,1,1,1,1,1,1,1,0],
   [0,0,1,1,1,1,1,1,1,0,0],
   [0,0,0,1,1,1,1,1,0,0,0],
   [0,0,0,0,1,1,1,0,0,0,0]],

  // Inverted pyramid
  [[0,0,0,0,1,1,1,0,0,0,0],
   [0,0,0,1,1,1,1,1,0,0,0],
   [0,0,1,1,1,1,1,1,1,0,0],
   [0,1,1,1,1,1,1,1,1,1,0],
   [1,1,1,1,1,1,1,1,1,1,1]],

  // V-shape (points down)
  [[1,1,0,0,0,0,0,0,0,1,1],
   [1,1,1,0,0,0,0,0,1,1,1],
   [0,1,1,1,0,0,0,1,1,1,0],
   [0,0,1,1,1,0,1,1,1,0,0],
   [0,0,0,1,1,1,1,1,0,0,0]],

  // Cross / Plus
  [[0,0,0,1,1,1,1,1,0,0,0],
   [0,0,0,1,1,1,1,1,0,0,0],
   [1,1,1,1,1,1,1,1,1,1,1],
   [0,0,0,1,1,1,1,1,0,0,0],
   [0,0,0,1,1,1,1,1,0,0,0]],

  // Arrow pointing right
  [[0,0,0,0,1,1,1,1,1,0,0],
   [0,0,1,1,1,1,1,1,1,1,0],
   [1,1,1,1,1,1,1,1,1,1,1],
   [0,0,1,1,1,1,1,1,1,1,0],
   [0,0,0,0,1,1,1,1,1,0,0]],

  // Hourglass
  [[1,1,1,1,1,1,1,1,1,1,1],
   [0,1,1,1,1,1,1,1,1,1,0],
   [0,0,0,0,1,1,1,0,0,0,0],
   [0,1,1,1,1,1,1,1,1,1,0],
   [1,1,1,1,1,1,1,1,1,1,1]],

  // Two columns
  [[1,1,1,1,0,0,0,1,1,1,1],
   [1,1,1,1,0,0,0,1,1,1,1],
   [1,1,1,1,0,0,0,1,1,1,1],
   [1,1,1,1,0,0,0,1,1,1,1],
   [1,1,1,1,0,0,0,1,1,1,1]],

  // W-shape
  [[1,1,0,0,0,1,0,0,0,1,1],
   [1,1,1,0,0,1,0,0,1,1,1],
   [1,1,1,1,0,1,0,1,1,1,1],
   [1,1,1,1,1,1,1,1,1,1,1],
   [1,1,0,1,1,1,1,1,0,1,1]],

  // Checkerboard rows
  [[1,0,1,0,1,0,1,0,1,0,1],
   [1,1,1,1,1,1,1,1,1,1,1],
   [1,0,1,0,1,0,1,0,1,0,1],
   [1,1,1,1,1,1,1,1,1,1,1],
   [1,0,1,0,1,0,1,0,1,0,1]],

  // Hollow frame
  [[1,1,1,1,1,1,1,1,1,1,1],
   [1,1,0,0,0,0,0,0,0,1,1],
   [1,1,0,0,0,0,0,0,0,1,1],
   [1,1,0,0,0,0,0,0,0,1,1],
   [1,1,1,1,1,1,1,1,1,1,1]],

  // Zigzag / stairs
  [[1,1,1,0,0,0,0,0,0,0,0],
   [1,1,1,1,1,0,0,0,0,0,0],
   [0,0,1,1,1,1,1,0,0,0,0],
   [0,0,0,0,1,1,1,1,1,0,0],
   [0,0,0,0,0,0,1,1,1,1,1]],

  // X-shape (diagonals)
  [[1,1,0,0,0,1,0,0,0,1,1],
   [0,1,1,0,1,1,1,0,1,1,0],
   [0,0,1,1,1,1,1,1,1,0,0],
   [0,1,1,0,1,1,1,0,1,1,0],
   [1,1,0,0,0,1,0,0,0,1,1]],
];

// ─── EnemyGrid ────────────────────────────────────────────────────────────────
class EnemyGrid {
  constructor(level, diffMode = 1) {
    this.enemies = [];
    this.offsetX = 0;
    this.offsetY = 0;
    this.direction = 1; // 1 = right, -1 = left
    this.animTimer = 0;
    this.animFrame = 0;
    this.shootTimer = 0;
    this.level = level;

    const diff = CONFIG.DIFFICULTY[Math.min(level - 1, CONFIG.DIFFICULTY.length - 1)];
    const mode = CONFIG.DIFFICULTY_MODES[diffMode];
    this.speedMult = diff.speedMult * mode.speedScale;
    this.shootInterval = diff.shootInterval * mode.shootScale;
    this.stepDown = CONFIG.ENEMY_STEP_DOWN * mode.stepScale;

    this._buildGrid();
  }

  _randomRowTypes() {
    // Place each type at least once, fill remaining rows randomly
    const result = new Array(CONFIG.ENEMY_ROWS).fill(null);
    for (const t of ['A', 'B', 'C']) {
      let pos;
      do { pos = Math.floor(Math.random() * CONFIG.ENEMY_ROWS); }
      while (result[pos] !== null);
      result[pos] = t;
    }
    for (let i = 0; i < result.length; i++) {
      if (result[i] === null) {
        const r = Math.random();
        result[i] = r < 0.4 ? 'A' : r < 0.75 ? 'B' : 'C';
      }
    }
    return result;
  }

  _buildGrid() {
    this.enemies = [];
    const rowTypes = this._randomRowTypes();
    const formation = ENEMY_FORMATIONS[Math.floor(Math.random() * ENEMY_FORMATIONS.length)];

    for (let row = 0; row < CONFIG.ENEMY_ROWS; row++) {
      for (let col = 0; col < CONFIG.ENEMY_COLS; col++) {
        if (!formation[row][col]) continue;
        const gx = CONFIG.ENEMY_START_X + col * CONFIG.ENEMY_SPACING_X;
        const gy = CONFIG.ENEMY_START_Y + row * CONFIG.ENEMY_SPACING_Y;
        this.enemies.push(new Enemy(col, row, rowTypes[row], gx, gy));
      }
    }
  }

  get alive() {
    return this.enemies.filter(e => !e.dead);
  }

  get count() {
    return this.alive.length;
  }

  _speedForCount(count) {
    // More enemies killed = faster
    const total = CONFIG.ENEMY_ROWS * CONFIG.ENEMY_COLS;
    const ratio = 1 - count / total;
    return CONFIG.ENEMY_BASE_SPEED * this.speedMult * (1 + ratio * 2.5);
  }

  update(dt) {
    const alive = this.alive;
    if (alive.length === 0) return;

    const speed = this._speedForCount(alive.length);

    // Animation
    this.animTimer += dt * 1000;
    if (this.animTimer >= CONFIG.ENEMY_ANIM_INTERVAL) {
      this.animTimer = 0;
      this.animFrame = 1 - this.animFrame;
      alive.forEach(e => e.frame = this.animFrame);
    }

    // Horizontal movement
    this.offsetX += speed * this.direction * dt;

    // Check bounds
    let minX = Infinity, maxX = -Infinity;
    for (const e of alive) {
      const wx = e.col * CONFIG.ENEMY_SPACING_X + CONFIG.ENEMY_START_X + this.offsetX;
      minX = Math.min(minX, wx - e.width / 2);
      maxX = Math.max(maxX, wx + e.width / 2);
    }

    if (this.direction === 1 && maxX >= CONFIG.WIDTH - 10) {
      this.direction = -1;
      this.offsetY += this.stepDown;
    } else if (this.direction === -1 && minX <= 10) {
      this.direction = 1;
      this.offsetY += this.stepDown;
    }

    // Update enemy world positions
    for (const e of alive) {
      e.gridX = e.col * CONFIG.ENEMY_SPACING_X + CONFIG.ENEMY_START_X + this.offsetX;
      e.gridY = e.row * CONFIG.ENEMY_SPACING_Y + CONFIG.ENEMY_START_Y + this.offsetY;
    }

    // Shooting
    this.shootTimer += dt * 1000;
    if (this.shootTimer >= this.shootInterval) {
      this.shootTimer = 0;
      const bullet = this._shoot(alive);
      if (bullet) return bullet;
    }

    return null;
  }

  _shoot(alive) {
    // Find bottom enemies per column
    const bottomMap = new Map();
    for (const e of alive) {
      if (!bottomMap.has(e.col) || e.row > bottomMap.get(e.col).row) {
        bottomMap.set(e.col, e);
      }
    }
    const candidates = [...bottomMap.values()];
    if (candidates.length === 0) return null;
    const shooter = candidates[Math.floor(Math.random() * candidates.length)];
    return new Bullet(shooter.x, shooter.bottom, 0, CONFIG.ENEMY_BULLET_SPEED, false);
  }

  hasReachedBottom() {
    return this.alive.some(e => e.bottom >= CONFIG.SHIELD_Y - 10);
  }

  draw(ctx) {
    for (const e of this.alive) {
      e.draw(ctx);
    }
  }
}

// ─── Shield ───────────────────────────────────────────────────────────────────
class Shield {
  constructor(x, y) {
    this.x = x; // center x
    this.y = y; // top y
    this.width = CONFIG.SHIELD_WIDTH;
    this.height = CONFIG.SHIELD_HEIGHT;

    // Pixel mask: 1 = solid, 0 = destroyed
    this.mask = new Uint8Array(this.width * this.height);
    this._initMask();
    this._canvas = null;
    this._dirty = true;
  }

  _initMask() {
    // Use the shield base sprite shape to init the mask
    // Rows 0-17: full wide, rows 18-23: sides only (notch at bottom)
    const w = this.width;
    const h = this.height;

    for (let row = 0; row < h; row++) {
      for (let col = 0; col < w; col++) {
        let solid = false;
        if (row < 18) {
          // Rounded top
          const margin = Math.max(0, 4 - row) * 2;
          solid = col >= margin && col < w - margin;
        } else {
          // Bottom notch
          const notchStart = Math.floor(w * 0.25);
          const notchEnd = Math.floor(w * 0.75);
          const notchDepth = row - 18;
          if (notchDepth <= 5) {
            solid = col < notchStart - notchDepth || col >= notchEnd + notchDepth;
          } else {
            solid = false;
          }
        }
        this.mask[row * w + col] = solid ? 1 : 0;
      }
    }
  }

  _rebuildCanvas() {
    if (!this._canvas) {
      this._canvas = new OffscreenCanvas(this.width, this.height);
    }
    const ctx = this._canvas.getContext('2d');
    ctx.clearRect(0, 0, this.width, this.height);

    const imageData = ctx.createImageData(this.width, this.height);
    const data = imageData.data;

    // Parse shield color
    const r = 0x00, g = 0xff, b = 0x88;

    for (let i = 0; i < this.mask.length; i++) {
      if (this.mask[i]) {
        data[i * 4 + 0] = r;
        data[i * 4 + 1] = g;
        data[i * 4 + 2] = b;
        data[i * 4 + 3] = 255;
      }
    }
    ctx.putImageData(imageData, 0, 0);
    this._dirty = false;
  }

  // Returns true if bullet hit shield
  checkBulletHit(bullet) {
    const bx = bullet.x - this.x + this.width / 2;
    const by = bullet.y - this.y;

    // Quick AABB
    if (bx < 0 || bx >= this.width || by < 0 || by >= this.height) return false;

    // Check if any pixel in bullet area is solid
    const bLeft = Math.floor(bx - bullet.width / 2);
    const bTop = Math.floor(by);
    const bRight = Math.ceil(bx + bullet.width / 2);
    const bBottom = Math.ceil(by + bullet.height);

    let hit = false;
    for (let py = Math.max(0, bTop); py < Math.min(this.height, bBottom); py++) {
      for (let px = Math.max(0, bLeft); px < Math.min(this.width, bRight); px++) {
        if (this.mask[py * this.width + px]) {
          hit = true;
          break;
        }
      }
      if (hit) break;
    }

    if (hit) {
      // Destroy pixels in radius
      const cx = Math.floor(bx + bullet.width / 2);
      const cy = bullet.isPlayer ? Math.floor(bTop) : Math.floor(bBottom);
      this._erode(cx, cy, CONFIG.SHIELD_HIT_RADIUS);
    }
    return hit;
  }

  _erode(cx, cy, radius) {
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        if (dx * dx + dy * dy <= radius * radius) {
          const px = cx + dx;
          const py = cy + dy;
          if (px >= 0 && px < this.width && py >= 0 && py < this.height) {
            this.mask[py * this.width + px] = 0;
          }
        }
      }
    }
    this._dirty = true;
  }

  get left() { return this.x - this.width / 2; }
  get right() { return this.x + this.width / 2; }
  get top() { return this.y; }
  get bottom() { return this.y + this.height; }

  draw(ctx) {
    if (this._dirty) this._rebuildCanvas();
    ctx.drawImage(this._canvas, this.left, this.top);
  }
}

// ─── BonusShip ────────────────────────────────────────────────────────────────
class BonusShip {
  constructor() {
    this.width = 48;
    this.height = 20;
    this.y = CONFIG.BONUS_SHIP_Y;
    this.direction = Math.random() < 0.5 ? 1 : -1;
    this.x = this.direction === 1 ? -this.width : CONFIG.WIDTH + this.width;
    this.vx = CONFIG.BONUS_SHIP_SPEED * this.direction;
    this.points = CONFIG.BONUS_SHIP_POINTS[Math.floor(Math.random() * CONFIG.BONUS_SHIP_POINTS.length)];
    this.dead = false;
    this.scorePopup = null;
    this.scorePopupTimer = 0;
  }

  update(dt) {
    this.x += this.vx * dt;
    if (this.x < -this.width - 10 || this.x > CONFIG.WIDTH + this.width + 10) {
      this.dead = true;
    }
  }

  get left() { return this.x - this.width / 2; }
  get right() { return this.x + this.width / 2; }
  get top() { return this.y - this.height / 2; }
  get bottom() { return this.y + this.height / 2; }

  draw(ctx) {
    ctx.drawImage(Sprites.bonusShip(), this.left, this.top);
  }
}

// ─── Coin ─────────────────────────────────────────────────────────────────────
class Coin {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vy = CONFIG.COIN_FALL_SPEED;
    this.size = CONFIG.COIN_SIZE;
    this.dead = false;
    this.animTimer = Math.random() * 1000;
    this.wobblePhase = Math.random() * Math.PI * 2;
  }

  update(dt) {
    this.y += this.vy * dt;
    this.animTimer += dt * 1000;
    if (this.y > CONFIG.HEIGHT + this.size) this.dead = true;
  }

  get left()   { return this.x - this.size / 2; }
  get right()  { return this.x + this.size / 2; }
  get top()    { return this.y - this.size / 2; }
  get bottom() { return this.y + this.size / 2; }

  draw(ctx) {
    const scaleX = Math.abs(Math.cos(this.animTimer * 0.005));
    const glow = (Math.sin(this.animTimer * 0.007 + this.wobblePhase) + 1) / 2;

    // Glow halo
    ctx.save();
    ctx.globalAlpha = 0.15 + glow * 0.25;
    ctx.fillStyle = '#ffdd00';
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size / 2 + 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;

    // Spinning coin body
    ctx.translate(this.x, this.y);
    ctx.scale(scaleX, 1);
    ctx.fillStyle = '#ffdd00';
    ctx.beginPath();
    ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
    ctx.fill();
    // Shine
    ctx.fillStyle = '#fffaaa';
    ctx.beginPath();
    ctx.arc(-1.5, -1.5, this.size / 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// ─── PowerUp ──────────────────────────────────────────────────────────────────
class PowerUp {
  constructor(x) {
    this.x = x;
    this.y = -CONFIG.POWERUP_SIZE;
    this.vy = CONFIG.POWERUP_FALL_SPEED;
    this.size = CONFIG.POWERUP_SIZE;
    this.type = Math.random() < 0.5 ? 'SUPER_LASER' : 'SPREAD';
    this.dead = false;
    this.animTimer = 0;
  }

  update(dt) {
    this.y += this.vy * dt;
    this.animTimer += dt * 1000;
    if (this.y > CONFIG.HEIGHT + this.size) this.dead = true;
  }

  get left()   { return this.x - this.size / 2; }
  get right()  { return this.x + this.size / 2; }
  get top()    { return this.y - this.size / 2; }
  get bottom() { return this.y + this.size / 2; }

  draw(ctx) {
    const cfg = CONFIG.WEAPON_TYPES[this.type];
    const glow = (Math.sin(this.animTimer * 0.004) + 1) / 2;
    const s = this.size;
    const lx = this.left;
    const ty = this.top;

    // Outer glow
    ctx.save();
    ctx.globalAlpha = 0.2 + glow * 0.4;
    ctx.fillStyle = cfg.color;
    ctx.fillRect(lx - 4, ty - 4, s + 8, s + 8);
    ctx.globalAlpha = 1;

    // Border box
    ctx.fillStyle = cfg.color;
    ctx.fillRect(lx, ty, s, s);

    // Inner background
    ctx.fillStyle = '#000820';
    ctx.fillRect(lx + 2, ty + 2, s - 4, s - 4);

    // Weapon icon
    ctx.fillStyle = cfg.color;
    if (this.type === 'SUPER_LASER') {
      // Single thick beam
      ctx.fillRect(this.x - 1, ty + 4, 2, s - 8);
      ctx.fillRect(this.x - 3, ty + 4, 6, 2);
    } else {
      // 5-way spread lines
      const len = 7;
      const cy = this.y + 3;
      for (const deg of [-45, -22, 0, 22, 45]) {
        const rad = deg * Math.PI / 180;
        ctx.beginPath();
        ctx.moveTo(this.x, cy);
        ctx.lineTo(this.x + Math.sin(rad) * len, cy - Math.cos(rad) * len);
        ctx.strokeStyle = cfg.color;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }

    ctx.restore();
  }
}

// ─── SwarmDrone ───────────────────────────────────────────────────────────────
class SwarmDrone {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this._startX = x;
    this.width = 20;
    this.height = 20;
    this.vy = CONFIG.SWARM_DRONE_SPEED;
    this.points = CONFIG.SWARM_DRONE_POINTS;
    this.color = CONFIG.SWARM_DRONE_COLOR;
    this._sineTimer = 0;
    this._sinePhase = Math.random() * Math.PI * 2;
    this._shootTimer = 1500 + Math.random() * 2500;
    this.dead = false;
  }

  update(dt) {
    this._sineTimer += dt * 1000;
    this.y += this.vy * dt;
    this.x = this._startX + Math.sin(this._sineTimer * 0.002 + this._sinePhase) * 22;
    if (this.y > CONFIG.HEIGHT + 30) this.dead = true;

    this._shootTimer -= dt * 1000;
    if (this._shootTimer <= 0) {
      this._shootTimer = 3000 + Math.random() * 2000;
      return new Bullet(this.x, this.bottom, 0, CONFIG.ENEMY_BULLET_SPEED, false);
    }
    return null;
  }

  get left()   { return this.x - this.width / 2; }
  get right()  { return this.x + this.width / 2; }
  get top()    { return this.y - this.height / 2; }
  get bottom() { return this.y + this.height / 2; }

  draw(ctx) {
    ctx.drawImage(Sprites.swarmDrone(), this.left, this.top);
  }
}

// ─── SwarmQueen ───────────────────────────────────────────────────────────────
class SwarmQueen {
  constructor(level, diffMode) {
    this.width = 80;
    this.height = 60;
    this.x = CONFIG.WIDTH / 2;
    this.y = Math.round(130 * CONFIG.HEIGHT / 600);
    this.hp = CONFIG.SWARM_QUEEN_HP_BASE + Math.max(0, level - 2) * CONFIG.SWARM_QUEEN_HP_PER_LEVEL;
    this.maxHp = this.hp;
    this.points = CONFIG.SWARM_QUEEN_POINTS;
    this.color = CONFIG.SWARM_QUEEN_COLOR;
    this.dead = false;
    this.isQueen = true;
    this.vulnerable = false;

    const mode = CONFIG.DIFFICULTY_MODES[diffMode];
    this._shootInterval = Math.max(800, CONFIG.SWARM_QUEEN_SHOOT_INTERVAL * mode.shootScale);
    this._shootTimer = this._shootInterval * 0.5;
    this._spawnTimer = 0;
    this._vulnTimer = 0;
    this._sineTimer = 0;
    this._animTimer = 0;
    this._pendingBullets = [];
    this._pendingDrones = [];
  }

  update(dt, playerX) {
    const ms = dt * 1000;
    this._sineTimer += ms;
    this._animTimer += ms;

    // Sinusoidal horizontal drift
    this.x = CONFIG.WIDTH / 2 + Math.sin(this._sineTimer * 0.0008) * 220;

    // Vulnerability cycle: last VULN_DURATION ms of each cycle = open
    this._vulnTimer += ms;
    if (this._vulnTimer >= CONFIG.SWARM_QUEEN_VULN_CYCLE) this._vulnTimer = 0;
    this.vulnerable = this._vulnTimer >= (CONFIG.SWARM_QUEEN_VULN_CYCLE - CONFIG.SWARM_QUEEN_VULN_DURATION);

    // Shooting
    this._shootTimer += ms;
    if (this._shootTimer >= this._shootInterval) {
      this._shootTimer = 0;
      this._fireAtPlayer(playerX);
    }

    // Drone spawning
    this._spawnTimer += ms;
    if (this._spawnTimer >= CONFIG.SWARM_QUEEN_SPAWN_INTERVAL) {
      this._spawnTimer = 0;
      this._spawnDrones();
    }
  }

  _fireAtPlayer(playerX) {
    const spd = CONFIG.ENEMY_BULLET_SPEED * 1.2;
    const tx = playerX != null ? playerX : CONFIG.WIDTH / 2;
    const dx = tx - this.x;
    const dy = CONFIG.PLAYER_Y - this.bottom;
    const dist = Math.sqrt(dx * dx + dy * dy) || 1;
    const nx = dx / dist;
    const ny = dy / dist;

    for (const off of [-0.35, 0, 0.35]) {
      const c = Math.cos(off), s = Math.sin(off);
      this._pendingBullets.push(
        new Bullet(this.x, this.bottom, (nx * c - ny * s) * spd, (nx * s + ny * c) * spd, false)
      );
    }
  }

  _spawnDrones() {
    for (let i = -1; i <= 1; i++) {
      this._pendingDrones.push(new SwarmDrone(this.x + i * 28, this.bottom + 4));
    }
  }

  get left()   { return this.x - this.width / 2; }
  get right()  { return this.x + this.width / 2; }
  get top()    { return this.y - this.height / 2; }
  get bottom() { return this.y + this.height / 2; }

  draw(ctx) {
    // Vulnerability glow pulse (behind sprite)
    if (this.vulnerable) {
      const pulse = (Math.sin(this._animTimer * 0.015) + 1) / 2;
      ctx.save();
      ctx.globalAlpha = 0.25 + pulse * 0.45;
      ctx.fillStyle = '#ff88ff';
      ctx.beginPath();
      ctx.arc(this.x, this.y + 10, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.drawImage(
      this.vulnerable ? Sprites.swarmQueenOpen() : Sprites.swarmQueenClosed(),
      this.left, this.top
    );

    // HP bar
    const barW = this.width;
    const barX = this.left;
    const barY = this.top - 12;
    const hpFrac = this.hp / this.maxHp;

    ctx.fillStyle = '#440022';
    ctx.fillRect(barX, barY, barW, 5);
    ctx.fillStyle = hpFrac > 0.5 ? '#ff44cc' : hpFrac > 0.25 ? '#ff8800' : '#ff2200';
    ctx.fillRect(barX, barY, Math.max(0, barW * hpFrac), 5);
    ctx.strokeStyle = '#880044';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, 5);

    // Label
    ctx.save();
    ctx.fillStyle = '#ff88ff';
    ctx.font = "bold 7px 'Press Start 2P', monospace";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SWARM QUEEN', this.x, this.top - 20);
    ctx.restore();
  }
}

// ─── SwarmQueenGrid ───────────────────────────────────────────────────────────
// Drop-in replacement for EnemyGrid on even levels.
class SwarmQueenGrid {
  constructor(level, diffMode) {
    this.queen = new SwarmQueen(level, diffMode);
    this.drones = [];
    this._bulletQueue = [];
  }

  get alive() {
    const result = this.drones.filter(d => !d.dead);
    if (!this.queen.dead) result.push(this.queen);
    return result;
  }

  get count() {
    return this.alive.length;
  }

  update(dt, playerX) {
    if (!this.queen.dead) {
      this.queen.update(dt, playerX);
      if (this.queen._pendingBullets.length > 0) {
        this._bulletQueue.push(...this.queen._pendingBullets);
        this.queen._pendingBullets = [];
      }
      if (this.queen._pendingDrones.length > 0) {
        this.drones.push(...this.queen._pendingDrones);
        this.queen._pendingDrones = [];
      }
    }

    for (const drone of this.drones.filter(d => !d.dead)) {
      const bullet = drone.update(dt);
      if (bullet) this._bulletQueue.push(bullet);
    }
    this.drones = this.drones.filter(d => !d.dead);

    return this._bulletQueue.shift() || null;
  }

  hasReachedBottom() {
    return this.drones.some(d => d.bottom >= CONFIG.SHIELD_Y - 10);
  }

  draw(ctx) {
    for (const drone of this.drones.filter(d => !d.dead)) drone.draw(ctx);
    if (!this.queen.dead) this.queen.draw(ctx);
  }
}

// ─── Dreadnought ──────────────────────────────────────────────────────────────
// Heavy battleship boss — always damageable, multi-phase, laser attack.
class Dreadnought {
  constructor(level, diffMode) {
    this.width = 192;
    this.height = 72;
    this.x = CONFIG.WIDTH / 2;
    this.y = Math.round(90 * CONFIG.HEIGHT / 600);
    this.dead = false;
    this.isDreadnought = true;

    const tier = Math.floor(level / 3);
    this.hp = CONFIG.DREADNOUGHT_HP_BASE + (tier - 1) * CONFIG.DREADNOUGHT_HP_PER_LEVEL;
    this.maxHp = this.hp;
    this.points = CONFIG.DREADNOUGHT_POINTS;
    this.color = CONFIG.DREADNOUGHT_COLOR;

    const mode = CONFIG.DIFFICULTY_MODES[diffMode];
    this._shootInterval = Math.max(600, CONFIG.DREADNOUGHT_SHOOT_INTERVAL * mode.shootScale);
    this._shootTimer = this._shootInterval * 0.5;
    this._laserTimer = 0;
    this._dir = 1;
    this._pendingBullets = [];
    this.laser = null;
  }

  get phase() {
    const ratio = this.hp / this.maxHp;
    if (ratio > 2 / 3) return 1;
    if (ratio > 1 / 3) return 2;
    return 3;
  }

  get _speed() {
    switch (this.phase) {
      case 1: return CONFIG.DREADNOUGHT_SPEED_P1;
      case 2: return CONFIG.DREADNOUGHT_SPEED_P2;
      default: return CONFIG.DREADNOUGHT_SPEED_P3;
    }
  }

  get left()   { return this.x - this.width / 2; }
  get right()  { return this.x + this.width / 2; }
  get top()    { return this.y - this.height / 2; }
  get bottom() { return this.y + this.height / 2; }

  update(dt, playerX) {
    const ms = dt * 1000;
    const phase = this.phase;

    // Movement — bounce left/right
    this.x += this._dir * this._speed * dt;
    if (this.right >= CONFIG.WIDTH - 20) { this.x = CONFIG.WIDTH - 20 - this.width / 2; this._dir = -1; }
    if (this.left <= 20) { this.x = 20 + this.width / 2; this._dir = 1; }

    // Shooting — phase 3 fires at double rate
    this._shootTimer += ms;
    const interval = this._shootInterval * (phase === 3 ? 0.5 : 1);
    if (this._shootTimer >= interval) {
      this._shootTimer = 0;
      this._fire(playerX, phase);
    }

    // Laser (phase 2+)
    if (phase >= 2) {
      if (!this.laser) {
        this._laserTimer += ms;
        if (this._laserTimer >= CONFIG.DREADNOUGHT_LASER_INTERVAL) {
          this._laserTimer = 0;
          this.laser = { charging: true, firing: false, x: this.x, chargeTimer: 0, fireTimer: 0 };
        }
      } else if (this.laser.charging) {
        this.laser.chargeTimer += ms;
        this.laser.x = this.x;
        if (this.laser.chargeTimer >= CONFIG.DREADNOUGHT_LASER_CHARGE) {
          this.laser.charging = false;
          this.laser.firing = true;
          this.laser.fireTimer = 0;
        }
      } else if (this.laser.firing) {
        this.laser.fireTimer += ms;
        if (this.laser.fireTimer >= CONFIG.DREADNOUGHT_LASER_FIRE) {
          this.laser = null;
        }
      }
    }
  }

  _fire(playerX, phase) {
    const spd = CONFIG.ENEMY_BULLET_SPEED;
    // Gun port X offsets: grid cols 6, 14, 26, 34 at scale 4, sprite centered
    // offset from sprite center (col 24): (col - 24) * 4 + 2 (half pixel)
    for (const col of [6, 14, 26, 34]) {
      const ox = (col - 24) * 4 + 2;
      this._pendingBullets.push(new Bullet(this.x + ox, this.bottom, 0, spd, false));
    }
    // Phase 2+: aimed bullet toward player
    if (phase >= 2 && playerX != null) {
      const dx = playerX - this.x;
      const dy = CONFIG.PLAYER_Y - this.bottom;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      this._pendingBullets.push(
        new Bullet(this.x, this.bottom, (dx / dist) * spd * 1.3, (dy / dist) * spd * 1.3, false)
      );
    }
  }

  draw(ctx) {
    // Laser charge glow behind sprite
    if (this.laser?.charging) {
      const p = this.laser.chargeTimer / CONFIG.DREADNOUGHT_LASER_CHARGE;
      ctx.save();
      ctx.globalAlpha = 0.2 + p * 0.5;
      ctx.fillStyle = '#00ccff';
      ctx.beginPath();
      ctx.arc(this.x, this.bottom - 8, 18 + p * 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    ctx.drawImage(Sprites.dreadnought(), this.left, this.top);

    // HP bar
    const barW = this.width;
    const barX = this.left;
    const barY = this.top - 14;
    const hpFrac = this.hp / this.maxHp;
    ctx.fillStyle = '#112233';
    ctx.fillRect(barX, barY, barW, 6);
    ctx.fillStyle = hpFrac > 0.5 ? '#00ccff' : hpFrac > 0.25 ? '#ff8800' : '#ff2200';
    ctx.fillRect(barX, barY, Math.max(0, barW * hpFrac), 6);
    ctx.strokeStyle = '#224466';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, 6);

    // Label
    ctx.save();
    ctx.fillStyle = '#66ddff';
    ctx.font = "bold 7px 'Press Start 2P', monospace";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DREADNOUGHT', this.x, this.top - 25);
    ctx.restore();
  }
}

// ─── DreadnoughtGrid ──────────────────────────────────────────────────────────
// Drop-in replacement for EnemyGrid / SwarmQueenGrid on levels % 3 === 0.
class DreadnoughtGrid {
  constructor(level, diffMode) {
    this.dreadnought = new Dreadnought(level, diffMode);
    this._bulletQueue = [];
  }

  get alive() {
    return this.dreadnought.dead ? [] : [this.dreadnought];
  }

  get count() {
    return this.alive.length;
  }

  update(dt, playerX) {
    if (!this.dreadnought.dead) {
      this.dreadnought.update(dt, playerX);
      if (this.dreadnought._pendingBullets.length > 0) {
        this._bulletQueue.push(...this.dreadnought._pendingBullets);
        this.dreadnought._pendingBullets = [];
      }
    }
    return this._bulletQueue.shift() || null;
  }

  hasReachedBottom() {
    return false;
  }

  draw(ctx) {
    if (!this.dreadnought.dead) this.dreadnought.draw(ctx);
  }
}

// ─── Mine ─────────────────────────────────────────────────────────────────────
class Mine {
  constructor(x, y) {
    this.x = x; this.y = y;
    this.size = CONFIG.HUNTER_MINE_SIZE;
    this.vy = CONFIG.HUNTER_MINE_FALL_SPEED;
    this._stopped = false; this._life = 0;
    this.isMine = true; this.dead = false; this._animTimer = 0;
    this.color = CONFIG.HUNTER_MINE_COLOR;
  }
  get left()   { return this.x - this.size / 2; }
  get right()  { return this.x + this.size / 2; }
  get top()    { return this.y - this.size / 2; }
  get bottom() { return this.y + this.size / 2; }
  update(dt) {
    this._animTimer += dt * 1000;
    if (!this._stopped) {
      this.y += this.vy * dt;
      if (this.y >= CONFIG.HUNTER_MINE_STOP_Y) { this.y = CONFIG.HUNTER_MINE_STOP_Y; this._stopped = true; }
    } else {
      this._life += dt * 1000;
      if (this._life >= CONFIG.HUNTER_MINE_LIFETIME) this.dead = true;
    }
  }
  draw(ctx) {
    const pulse = (Math.sin(this._animTimer * 0.005) + 1) / 2;
    const s = this.size / 2;
    ctx.save();
    ctx.globalAlpha = 0.25 + pulse * 0.35;
    ctx.fillStyle = this.color;
    ctx.beginPath(); ctx.arc(this.x, this.y, s + 6, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y - s); ctx.lineTo(this.x + s, this.y);
    ctx.lineTo(this.x, this.y + s); ctx.lineTo(this.x - s, this.y);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffaa00';
    ctx.beginPath(); ctx.arc(this.x, this.y, 3, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

// ─── Hunter ───────────────────────────────────────────────────────────────────
class Hunter {
  constructor(level, diffMode) {
    this.x = CONFIG.WIDTH / 2; this.y = Math.round(110 * CONFIG.HEIGHT / 600);
    this.width = 48; this.height = 30;
    this.dead = false; this.isHunter = true;
    const tier = Math.floor(level / 5);
    this.hp = CONFIG.HUNTER_HP_BASE + (tier - 1) * CONFIG.HUNTER_HP_PER_LEVEL;
    this.maxHp = this.hp;
    this.points = CONFIG.HUNTER_POINTS; this.color = CONFIG.HUNTER_COLOR;
    this._missileTimer = CONFIG.HUNTER_MISSILE_INTERVAL * 0.6;
    this._mineTimer = CONFIG.HUNTER_MINE_INTERVAL * 0.8;
    this._pendingBullets = []; this._pendingMines = []; this._animTimer = 0;
  }
  get phase() { return (this.hp / this.maxHp) <= 1/3 ? 2 : 1; }
  get left()   { return this.x - this.width / 2; }
  get right()  { return this.x + this.width / 2; }
  get top()    { return this.y - this.height / 2; }
  get bottom() { return this.y + this.height / 2; }
  update(dt, playerX) {
    const ms = dt * 1000;
    this._animTimer += ms;
    const tx = playerX ?? CONFIG.WIDTH / 2;
    const dx = tx - this.x;
    this.x += Math.sign(dx) * Math.min(Math.abs(dx), CONFIG.HUNTER_SPEED * dt);
    this.x = Math.max(this.width / 2 + 10, Math.min(CONFIG.WIDTH - this.width / 2 - 10, this.x));
    const interval = this.phase === 2 ? CONFIG.HUNTER_MISSILE_INTERVAL * 0.5 : CONFIG.HUNTER_MISSILE_INTERVAL;
    this._missileTimer += ms;
    if (this._missileTimer >= interval) {
      this._missileTimer = 0;
      const b = new Bullet(this.x, this.bottom, 0, CONFIG.HUNTER_MISSILE_SPEED, false);
      b.homing = true;
      this._pendingBullets.push(b);
    }
    this._mineTimer += ms;
    if (this._mineTimer >= CONFIG.HUNTER_MINE_INTERVAL) {
      this._mineTimer = 0;
      this._pendingMines.push(new Mine(this.x, this.bottom + 5));
    }
  }
  draw(ctx) {
    if (this.phase === 2) {
      const pulse = (Math.sin(this._animTimer * 0.008) + 1) / 2;
      ctx.save(); ctx.globalAlpha = 0.2 + pulse * 0.4; ctx.fillStyle = '#ff2244';
      ctx.beginPath(); ctx.arc(this.x, this.y, 32, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
    ctx.drawImage(Sprites.hunter(), this.left, this.top);
    const barW = this.width, barX = this.left, barY = this.top - 12;
    const hpFrac = this.hp / this.maxHp;
    ctx.fillStyle = '#330011'; ctx.fillRect(barX, barY, barW, 5);
    ctx.fillStyle = hpFrac > 0.5 ? '#ff2244' : hpFrac > 0.25 ? '#ff8800' : '#ff0000';
    ctx.fillRect(barX, barY, Math.max(0, barW * hpFrac), 5);
    ctx.strokeStyle = '#660022'; ctx.lineWidth = 1; ctx.strokeRect(barX, barY, barW, 5);
    ctx.save(); ctx.fillStyle = '#ff4466'; ctx.font = "bold 7px 'Press Start 2P', monospace";
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('HUNTER', this.x, this.top - 22); ctx.restore();
  }
}

// ─── HunterGrid ───────────────────────────────────────────────────────────────
class HunterGrid {
  constructor(level, diffMode) {
    this.hunter = new Hunter(level, diffMode);
    this._bulletQueue = []; this._pendingMines = [];
  }
  get alive() { return this.hunter.dead ? [] : [this.hunter]; }
  get count()  { return this.alive.length; }
  update(dt, playerX) {
    if (!this.hunter.dead) {
      this.hunter.update(dt, playerX);
      if (this.hunter._pendingBullets.length > 0) {
        this._bulletQueue.push(...this.hunter._pendingBullets);
        this.hunter._pendingBullets = [];
      }
      if (this.hunter._pendingMines.length > 0) {
        this._pendingMines.push(...this.hunter._pendingMines);
        this.hunter._pendingMines = [];
      }
    }
    return this._bulletQueue.shift() || null;
  }
  hasReachedBottom() { return false; }
  draw(ctx) { if (!this.hunter.dead) this.hunter.draw(ctx); }
}

// ─── FortressTurret ───────────────────────────────────────────────────────────
class FortressTurret {
  constructor(x, y, index, level, diffMode) {
    this.x = x;
    this.y = y;
    this.width = 28;
    this.height = 28;
    this.isFortressTurret = true;
    this.dead = false;

    const tier = Math.floor(level / 4);
    this.hp = CONFIG.FORTRESS_TURRET_HP_BASE + (tier - 1) * CONFIG.FORTRESS_TURRET_HP_PER_LEVEL;
    this.maxHp = this.hp;
    this.points = CONFIG.FORTRESS_TURRET_POINTS;
    this.color = CONFIG.FORTRESS_TURRET_COLOR;

    // Stagger timers: turret 3 fires first at 500ms, turret 0 fires at 2000ms
    this._shootTimer = CONFIG.FORTRESS_TURRET_SHOOT_INTERVAL - index * 500;
  }

  get left()   { return this.x - this.width / 2; }
  get right()  { return this.x + this.width / 2; }
  get top()    { return this.y - this.height / 2; }
  get bottom() { return this.y + this.height / 2; }

  update(dt, playerX) {
    this._shootTimer -= dt * 1000;
    if (this._shootTimer <= 0) {
      this._shootTimer = CONFIG.FORTRESS_TURRET_SHOOT_INTERVAL;
      const tx = playerX != null ? playerX : CONFIG.WIDTH / 2;
      const dx = tx - this.x;
      const dy = CONFIG.PLAYER_Y - this.bottom;
      const dist = Math.sqrt(dx * dx + dy * dy) || 1;
      const spd = CONFIG.ENEMY_BULLET_SPEED;
      return new Bullet(this.x, this.bottom, (dx / dist) * spd, (dy / dist) * spd, false);
    }
    return null;
  }

  draw(ctx) {
    ctx.drawImage(Sprites.fortressTurret(), this.left, this.top);

    const barW = this.width;
    const barX = this.left;
    const barY = this.top - 8;
    const hpFrac = this.hp / this.maxHp;
    ctx.fillStyle = '#223344';
    ctx.fillRect(barX, barY, barW, 4);
    ctx.fillStyle = hpFrac > 0.5 ? '#aabbcc' : hpFrac > 0.25 ? '#ff8800' : '#ff2200';
    ctx.fillRect(barX, barY, Math.max(0, barW * hpFrac), 4);
    ctx.strokeStyle = '#445566';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, 4);
  }
}

// ─── FortressCore ─────────────────────────────────────────────────────────────
class FortressCore {
  constructor(x, y, level) {
    this.x = x;
    this.y = y;
    this.width = 36;
    this.height = 36;
    this.isFortressCore = true;
    this.dead = false;

    const tier = Math.floor(level / 4);
    this.hp = CONFIG.FORTRESS_CORE_HP_BASE + (tier - 1) * CONFIG.FORTRESS_CORE_HP_PER_LEVEL;
    this.maxHp = this.hp;
    this.points = CONFIG.FORTRESS_POINTS;
    this.color = CONFIG.FORTRESS_CORE_COLOR;

    this._shootTimer = CONFIG.FORTRESS_CORE_SHOOT_INTERVAL * 0.5;
    this._pendingBullets = [];
    this._animTimer = 0;
  }

  get left()   { return this.x - this.width / 2; }
  get right()  { return this.x + this.width / 2; }
  get top()    { return this.y - this.height / 2; }
  get bottom() { return this.y + this.height / 2; }

  update(dt) {
    const ms = dt * 1000;
    this._animTimer += ms;
    this._shootTimer -= ms;
    if (this._shootTimer <= 0) {
      this._shootTimer = CONFIG.FORTRESS_CORE_SHOOT_INTERVAL;
      const spd = CONFIG.ENEMY_BULLET_SPEED;
      for (let i = 0; i < 7; i++) {
        const angle = (-40 + i * (80 / 6)) * Math.PI / 180;
        this._pendingBullets.push(
          new Bullet(this.x, this.bottom, Math.sin(angle) * spd, Math.cos(angle) * spd, false)
        );
      }
    }
  }

  draw(ctx) {
    // Pulsing glow
    const pulse = (Math.sin(this._animTimer * 0.006) + 1) / 2;
    ctx.save();
    ctx.globalAlpha = 0.3 + pulse * 0.5;
    ctx.fillStyle = CONFIG.FORTRESS_CORE_COLOR;
    ctx.beginPath();
    ctx.arc(this.x, this.y, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.drawImage(Sprites.fortressCore(), this.left, this.top);

    const barW = this.width;
    const barX = this.left;
    const barY = this.top - 10;
    const hpFrac = this.hp / this.maxHp;
    ctx.fillStyle = '#442200';
    ctx.fillRect(barX, barY, barW, 5);
    ctx.fillStyle = hpFrac > 0.5 ? '#ff8800' : hpFrac > 0.25 ? '#ff4400' : '#ff2200';
    ctx.fillRect(barX, barY, Math.max(0, barW * hpFrac), 5);
    ctx.strokeStyle = '#884400';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX, barY, barW, 5);
  }
}

// ─── Fortress ─────────────────────────────────────────────────────────────────
class Fortress {
  constructor(level, diffMode) {
    this.x = CONFIG.WIDTH / 2;
    this.y = Math.round(68 * CONFIG.HEIGHT / 600);
    this.width = 200;
    this.height = 64;

    const turretY = this.y + this.height / 2 + 14;
    this.turrets = [-80, -27, 27, 80].map((ox, i) =>
      new FortressTurret(this.x + ox, turretY, i, level, diffMode)
    );
    this.core = new FortressCore(this.x, this.y, level);
    this._pendingBullets = [];
  }

  update(dt, playerX) {
    this._pendingBullets = [];
    const allTurretsDead = this.turrets.every(t => t.dead);

    for (const t of this.turrets) {
      if (!t.dead) {
        const b = t.update(dt, playerX);
        if (b) this._pendingBullets.push(b);
      }
    }

    if (allTurretsDead && !this.core.dead) {
      this.core.update(dt, playerX);
      if (this.core._pendingBullets.length > 0) {
        this._pendingBullets.push(...this.core._pendingBullets);
        this.core._pendingBullets = [];
      }
    }
  }

  draw(ctx) {
    ctx.drawImage(Sprites.fortressBody(), this.x - this.width / 2, this.y - this.height / 2);

    for (const t of this.turrets) {
      if (!t.dead) t.draw(ctx);
    }

    if (this.turrets.every(t => t.dead) && !this.core.dead) {
      this.core.draw(ctx);
    }
  }
}

// ─── FortressGrid ─────────────────────────────────────────────────────────────
// Drop-in replacement for EnemyGrid on levels % 4 === 0.
class FortressGrid {
  constructor(level, diffMode) {
    this.fortress = new Fortress(level, diffMode);
    this._bulletQueue = [];
  }

  get alive() {
    const liveTurrets = this.fortress.turrets.filter(t => !t.dead);
    if (liveTurrets.length > 0) return liveTurrets;
    if (!this.fortress.core.dead) return [this.fortress.core];
    return [];
  }

  get count() {
    return this.alive.length;
  }

  update(dt, playerX) {
    this.fortress.update(dt, playerX);
    if (this.fortress._pendingBullets.length > 0) {
      this._bulletQueue.push(...this.fortress._pendingBullets);
      this.fortress._pendingBullets = [];
    }
    return this._bulletQueue.shift() || null;
  }

  hasReachedBottom() {
    return false;
  }

  draw(ctx) {
    this.fortress.draw(ctx);
  }
}
