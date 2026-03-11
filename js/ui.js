'use strict';

const UI = (() => {
  // Leaderboard helpers
  function loadScores() {
    try {
      const data = localStorage.getItem(CONFIG.LEADERBOARD_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      return [];
    }
  }

  function saveScores(scores) {
    try {
      localStorage.setItem(CONFIG.LEADERBOARD_KEY, JSON.stringify(scores));
    } catch (e) {}
  }

  function addScore(name, score, level) {
    const scores = loadScores();
    scores.push({
      name: name.toUpperCase().slice(0, 3),
      score,
      level,
      date: new Date().toLocaleDateString(),
    });
    scores.sort((a, b) => b.score - a.score);
    const top = scores.slice(0, CONFIG.LEADERBOARD_MAX);
    saveScores(top);
    return top;
  }

  function isHighScore(score) {
    const scores = loadScores();
    if (scores.length < CONFIG.LEADERBOARD_MAX) return true;
    return score > scores[scores.length - 1].score;
  }

  // Drawing helpers
  function text(ctx, str, x, y, options = {}) {
    const {
      color = '#ffffff',
      size = 16,
      align = 'center',
      alpha = 1,
      shadow = null,
    } = options;

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `${size}px 'Press Start 2P', monospace`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';

    if (shadow) {
      ctx.fillStyle = shadow;
      ctx.fillText(str, x + 2, y + 2);
    }

    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
    ctx.restore();
  }

  // HUD
  function drawHUD(ctx, score, lives, level, hiScore, weaponType = 'BASIC', weaponTimer = 0, bombCharge = 0, bombReady = false, coinCount = 0) {
    // Score
    text(ctx, 'SCORE', 120, 16, { color: '#aaaaaa', size: 10 });
    text(ctx, String(score).padStart(6, '0'), 120, 32, { color: '#ffffff', size: 14 });

    // Hi-score
    text(ctx, 'HI-SCORE', CONFIG.WIDTH / 2, 16, { color: '#aaaaaa', size: 10 });
    text(ctx, String(hiScore).padStart(6, '0'), CONFIG.WIDTH / 2, 32, { color: '#ffdd00', size: 14 });

    // Level
    text(ctx, 'LEVEL', CONFIG.WIDTH - 120, 16, { color: '#aaaaaa', size: 10 });
    text(ctx, String(level), CONFIG.WIDTH - 120, 32, { color: '#00ff88', size: 14 });

    // Coins
    const nextBonus = CONFIG.COIN_LIFE_BONUS_AT - (coinCount % CONFIG.COIN_LIFE_BONUS_AT);
    ctx.save();
    ctx.fillStyle = '#ffdd00';
    ctx.beginPath();
    ctx.arc(CONFIG.WIDTH - 185, 24, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffaaa';
    ctx.beginPath();
    ctx.arc(CONFIG.WIDTH - 187, 22, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    text(ctx, String(coinCount), CONFIG.WIDTH - 174, 24, { color: '#ffdd00', size: 10, align: 'left' });
    text(ctx, `next 1UP: ${nextBonus}`, CONFIG.WIDTH - 185, 38, { color: '#555555', size: 7, align: 'left' });

    // Lives
    const playerSprite = Sprites.player();
    for (let i = 0; i < lives; i++) {
      ctx.drawImage(playerSprite, 20 + i * 36, CONFIG.HEIGHT - 30, 24, 18);
    }
    text(ctx, `${lives}×`, 12, CONFIG.HEIGHT - 20, { color: '#aaaaaa', size: 10, align: 'left' });

    // Bottom line
    ctx.fillStyle = '#00ff8844';
    ctx.fillRect(0, CONFIG.HEIGHT - 40, CONFIG.WIDTH, 1);

    // Bomb charge indicator (bottom center)
    {
      const fill = Math.min(1, bombCharge / CONFIG.BOMB_CHARGE_TIME);
      const barW = 90;
      const barX = CONFIG.WIDTH / 2 - barW / 2;
      const barY = CONFIG.HEIGHT - 14;
      const color = bombReady ? '#ff6600' : '#994400';

      text(ctx, 'BOMB', CONFIG.WIDTH / 2, CONFIG.HEIGHT - 28, {
        color: bombReady ? '#ff6600' : '#555555',
        size: 8,
      });

      ctx.fillStyle = '#222222';
      ctx.fillRect(barX, barY, barW, 5);
      ctx.fillStyle = color;
      ctx.fillRect(barX, barY, barW * fill, 5);

      if (bombReady) {
        const pulse = (Math.sin(Date.now() * 0.008) + 1) / 2;
        ctx.save();
        ctx.globalAlpha = 0.25 + pulse * 0.35;
        ctx.fillStyle = '#ff6600';
        ctx.fillRect(barX - 3, barY - 2, barW + 6, 9);
        ctx.restore();
      }
    }

    // Weapon indicator (bottom right)
    if (weaponType !== 'BASIC') {
      const wt = CONFIG.WEAPON_TYPES[weaponType];
      text(ctx, wt.label, CONFIG.WIDTH - 20, CONFIG.HEIGHT - 28, {
        color: wt.color,
        size: 8,
        align: 'right',
      });
      const barW = 120;
      const barX = CONFIG.WIDTH - 20 - barW;
      const barY = CONFIG.HEIGHT - 14;
      const fill = Math.max(0, weaponTimer / CONFIG.POWERUP_DURATION);
      ctx.fillStyle = '#333333';
      ctx.fillRect(barX, barY, barW, 4);
      ctx.fillStyle = wt.color;
      ctx.fillRect(barX, barY, barW * fill, 4);
    }
  }

  // Main menu
  function drawMenu(ctx, stars, time, diffMode, bgTheme = -1, shieldsEnabled = true) {
    drawStars(ctx, stars);

    // Title
    text(ctx, 'GALAXY', CONFIG.WIDTH / 2, 105, {
      color: '#00ff88',
      size: 44,
      shadow: '#004422',
    });
    text(ctx, 'INVASION', CONFIG.WIDTH / 2, 158, {
      color: '#00ff88',
      size: 44,
      shadow: '#004422',
    });

    // Difficulty selector
    text(ctx, 'SELECT DIFFICULTY', CONFIG.WIDTH / 2, 218, { color: '#888888', size: 9 });

    const modes = CONFIG.DIFFICULTY_MODES;
    const boxW = 160, boxH = 58, gap = 18;
    const totalW = modes.length * boxW + (modes.length - 1) * gap;
    const startX = CONFIG.WIDTH / 2 - totalW / 2;

    modes.forEach((mode, i) => {
      const bx = startX + i * (boxW + gap);
      const by = 235;
      const selected = i === diffMode;

      // Box background
      if (selected) {
        ctx.fillStyle = mode.color + '22';
        ctx.fillRect(bx, by, boxW, boxH);
      }

      // Box border
      ctx.strokeStyle = selected ? mode.color : '#333333';
      ctx.lineWidth = selected ? 3 : 1;
      ctx.strokeRect(bx, by, boxW, boxH);

      // Label
      text(ctx, mode.name, bx + boxW / 2, by + boxH / 2, {
        color: selected ? mode.color : '#555555',
        size: 14,
      });
    });

    text(ctx, '\u2190 \u2192  SELECT DIFFICULTY', CONFIG.WIDTH / 2, 307, { color: '#555555', size: 8 });

    // ── Background selector ──────────────────────────────────────────────────
    const bgCount = Background.getThemeCount();
    const bgName  = bgTheme === -1 ? 'RANDOM' : Background.getTheme(bgTheme).name;
    const bgColor = bgTheme === -1 ? '#888888' : Background.getTheme(bgTheme).color;

    text(ctx, 'BACKGROUND', CONFIG.WIDTH / 2, 325, { color: '#444466', size: 8 });

    // Arrow buttons + name
    const arrowAlpha = 0.55;
    text(ctx, '\u25C4', CONFIG.WIDTH / 2 - 100, 344, { color: bgColor, size: 12, alpha: arrowAlpha });
    text(ctx, bgName,   CONFIG.WIDTH / 2,       344, { color: bgColor, size: 11 });
    text(ctx, '\u25BA', CONFIG.WIDTH / 2 + 100, 344, { color: bgColor, size: 12, alpha: arrowAlpha });

    text(ctx, '\u2191 \u2193  CYCLE BACKGROUND', CONFIG.WIDTH / 2, 360, { color: '#444455', size: 7 });

    // ── Shields toggle ───────────────────────────────────────────────────────
    text(ctx, 'SHIELDS', CONFIG.WIDTH / 2, 377, { color: '#444466', size: 8 });
    const shieldColor = shieldsEnabled ? '#00ff88' : '#555555';
    text(ctx, shieldsEnabled ? '[ ON ]' : '[ OFF ]', CONFIG.WIDTH / 2, 392, { color: shieldColor, size: 10 });
    text(ctx, 'TAB  TOGGLE SHIELDS', CONFIG.WIDTH / 2, 407, { color: '#333344', size: 7 });

    // ── Enemy showcase (shifted down to make room) ───────────────────────────
    const centerX = CONFIG.WIDTH / 2;
    const frame = Math.floor(time / 500) % 2;

    const rows = [
      { sprite: Sprites.enemyC(frame), y: 422, label: '= 40 PTS' },
      { sprite: Sprites.enemyB(frame), y: 450, label: '= 20 PTS' },
      { sprite: Sprites.enemyA(frame), y: 478, label: '= 10 PTS' },
      { sprite: Sprites.bonusShip(),   y: 506, label: '= ??? PTS' },
    ];

    for (const row of rows) {
      ctx.drawImage(row.sprite, centerX - 130, row.y - 11);
      text(ctx, row.label, centerX - 58, row.y, { color: '#888888', size: 9, align: 'left' });
    }

    // Press Enter blink
    const blink = Math.floor(time / 500) % 2 === 0;
    if (blink) {
      text(ctx, 'PRESS ENTER TO START', CONFIG.WIDTH / 2, 540, {
        color: '#ffdd00',
        size: 12,
      });
    }

    text(ctx, 'A/D: MOVE   SPACE: FIRE   X: BOMB   P: PAUSE', CONFIG.WIDTH / 2, 570, {
      color: '#444444',
      size: 8,
    });
  }

  // Pause overlay
  function drawPause(ctx) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);
    text(ctx, 'PAUSED', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 - 20, {
      color: '#ffdd00',
      size: 32,
    });
    text(ctx, 'PRESS P TO RESUME', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 + 30, {
      color: '#aaaaaa',
      size: 12,
    });
  }

  // Level clear
  function drawLevelClear(ctx, level, timer) {
    const alpha = Math.min(1, timer / 500);
    ctx.fillStyle = `rgba(0,0,0,${alpha * 0.5})`;
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    text(ctx, 'WAVE CLEARED!', CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 - 30, {
      color: '#00ff88',
      size: 24,
      alpha,
    });
    text(ctx, `NEXT LEVEL: ${level}`, CONFIG.WIDTH / 2, CONFIG.HEIGHT / 2 + 20, {
      color: '#ffdd00',
      size: 18,
      alpha,
    });
  }

  // Game over screen
  function drawGameOver(ctx, score, stars, isNew, enteredName, cursorBlink) {
    drawStars(ctx, stars);

    text(ctx, 'GAME OVER', CONFIG.WIDTH / 2, 180, {
      color: '#ff4466',
      size: 40,
      shadow: '#660022',
    });

    text(ctx, `SCORE: ${String(score).padStart(6, '0')}`, CONFIG.WIDTH / 2, 270, {
      color: '#ffffff',
      size: 18,
    });

    if (isNew) {
      text(ctx, 'NEW HIGH SCORE!', CONFIG.WIDTH / 2, 330, {
        color: '#ffdd00',
        size: 14,
      });
      text(ctx, 'ENTER YOUR NAME:', CONFIG.WIDTH / 2, 370, {
        color: '#aaaaaa',
        size: 12,
      });

      // Name entry boxes
      const chars = (enteredName + '___').slice(0, 3).split('');
      const boxW = 40, boxH = 50, gap = 16;
      const startX = CONFIG.WIDTH / 2 - (boxW * 3 + gap * 2) / 2;

      chars.forEach((ch, i) => {
        const bx = startX + i * (boxW + gap);
        const isCursor = i === enteredName.length && cursorBlink;

        ctx.strokeStyle = isCursor ? '#ffdd00' : '#444444';
        ctx.lineWidth = 2;
        ctx.strokeRect(bx, 395, boxW, boxH);

        if (ch !== '_') {
          text(ctx, ch, bx + boxW / 2, 420, { color: '#ffffff', size: 20 });
        } else if (i === enteredName.length && cursorBlink) {
          ctx.fillStyle = '#ffdd00';
          ctx.fillRect(bx + 8, 435, 24, 3);
        }
      });
    } else {
      text(ctx, 'PRESS ENTER TO CONTINUE', CONFIG.WIDTH / 2, 380, {
        color: '#aaaaaa',
        size: 10,
      });
    }
  }

  // Leaderboard
  function drawLeaderboard(ctx, scores, stars) {
    drawStars(ctx, stars);

    text(ctx, 'HIGH SCORES', CONFIG.WIDTH / 2, 60, {
      color: '#ffdd00',
      size: 20,
    });

    ctx.fillStyle = '#333333';
    ctx.fillRect(100, 90, CONFIG.WIDTH - 200, 2);

    const top = scores.slice(0, 10);
    top.forEach((entry, i) => {
      const y = 130 + i * 38;
      const rank = i + 1;
      const rankColor = rank === 1 ? '#ffdd00' : rank === 2 ? '#cccccc' : rank === 3 ? '#ff9900' : '#666666';

      text(ctx, `${rank}.`, 130, y, { color: rankColor, size: 12, align: 'left' });
      text(ctx, entry.name, 185, y, { color: '#ffffff', size: 12, align: 'left' });
      text(ctx, String(entry.score).padStart(6, '0'), CONFIG.WIDTH / 2 + 20, y, { color: '#00ff88', size: 12 });
      text(ctx, `LVL ${entry.level}`, CONFIG.WIDTH - 180, y, { color: '#aaaaaa', size: 10, align: 'left' });
      text(ctx, entry.date, CONFIG.WIDTH - 80, y, { color: '#444444', size: 8, align: 'right' });
    });

    if (top.length === 0) {
      text(ctx, 'NO SCORES YET', CONFIG.WIDTH / 2, 300, { color: '#444444', size: 14 });
    }

    const blink = Math.floor(Date.now() / 600) % 2 === 0;
    if (blink) {
      text(ctx, 'PRESS ENTER TO PLAY', CONFIG.WIDTH / 2, 530, { color: '#aaaaaa', size: 10 });
    }
  }

  // Shop screen
  function drawShop(ctx, stars, skinOrder, selectedIdx, ownedSkins, activeSkin, coinCount, upgradeDoubleGun) {
    drawStars(ctx, stars);

    // Dark overlay
    ctx.fillStyle = 'rgba(0,0,15,0.88)';
    ctx.fillRect(0, 0, CONFIG.WIDTH, CONFIG.HEIGHT);

    // Title
    text(ctx, 'SHOP', CONFIG.WIDTH / 2, 52, { color: '#ffdd00', size: 28, shadow: '#664400' });

    // Coin counter
    ctx.fillStyle = '#ffdd00';
    ctx.beginPath();
    ctx.arc(CONFIG.WIDTH / 2 - 60, 92, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fffaaa';
    ctx.beginPath();
    ctx.arc(CONFIG.WIDTH / 2 - 63, 89, 3, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, `${coinCount} COINS`, CONFIG.WIDTH / 2 + 10, 92, { color: '#ffdd00', size: 12 });

    // Skin cards
    const cardW = 152;
    const cardH = 210;
    const gap = 18;
    const totalW = skinOrder.length * cardW + (skinOrder.length - 1) * gap;
    const startX = (CONFIG.WIDTH - totalW) / 2;
    const cardY = 128;

    skinOrder.forEach((skinKey, i) => {
      const cfg = CONFIG.SKINS[skinKey];
      const bx = startX + i * (cardW + gap);
      const selected = i === selectedIdx;
      const owned = ownedSkins.has(skinKey);
      const equipped = skinKey === activeSkin;

      // Card background
      ctx.fillStyle = selected ? cfg.color + '18' : '#07070f';
      ctx.fillRect(bx, cardY, cardW, cardH);

      // Card border
      ctx.strokeStyle = equipped ? '#ffffff' : selected ? cfg.color : '#2a2a44';
      ctx.lineWidth = equipped ? 3 : selected ? 2 : 1;
      ctx.strokeRect(bx, cardY, cardW, cardH);

      // EQUIPPED ribbon
      if (equipped) {
        ctx.fillStyle = '#ffffff22';
        ctx.fillRect(bx + 1, cardY + 1, cardW - 2, 14);
        text(ctx, '▶ EQUIPPED', bx + cardW / 2, cardY + 8, { color: '#ffffff', size: 7 });
      }

      // Ship preview
      const sprite = Sprites.playerSkin(skinKey);
      const pw = 48, ph = 36;
      ctx.drawImage(sprite, bx + cardW / 2 - pw / 2, cardY + 28, pw, ph);

      // Skin name
      text(ctx, cfg.label, bx + cardW / 2, cardY + 88, { color: cfg.color, size: 9 });

      // Description
      text(ctx, cfg.desc, bx + cardW / 2, cardY + 106, { color: '#666688', size: 7 });

      // Price / ownership
      if (cfg.price === 0) {
        text(ctx, 'FREE', bx + cardW / 2, cardY + 130, { color: '#00ff88', size: 9 });
      } else if (owned) {
        text(ctx, 'OWNED', bx + cardW / 2, cardY + 130, { color: '#888899', size: 8 });
      } else {
        // Coin icon + price
        ctx.fillStyle = coinCount >= cfg.price ? '#ffdd00' : '#664422';
        ctx.beginPath();
        ctx.arc(bx + cardW / 2 - 20, cardY + 130, 5, 0, Math.PI * 2);
        ctx.fill();
        text(ctx, String(cfg.price), bx + cardW / 2, cardY + 130, {
          color: coinCount >= cfg.price ? '#ffdd00' : '#774433',
          size: 9,
        });
      }

      // Action button
      if (selected) {
        let btnLabel, btnColor;
        if (equipped) {
          btnLabel = 'ACTIVE'; btnColor = '#444455';
        } else if (owned) {
          btnLabel = 'EQUIP ↵'; btnColor = '#00ff88';
        } else if (coinCount >= cfg.price) {
          btnLabel = 'BUY ↵'; btnColor = '#ffdd00';
        } else {
          btnLabel = 'NEED ' + (cfg.price - coinCount) + ' MORE'; btnColor = '#554433';
        }
        ctx.fillStyle = btnColor + '22';
        ctx.fillRect(bx + 16, cardY + 168, cardW - 32, 28);
        ctx.strokeStyle = btnColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(bx + 16, cardY + 168, cardW - 32, 28);
        text(ctx, btnLabel, bx + cardW / 2, cardY + 182, { color: btnColor, size: 7 });
      }
    });

    // Upgrades section
    const upgrades = CONFIG.SHOP_UPGRADES;
    const upCardW = 220;
    const upCardH = 72;
    const upCardY = cardY + cardH + 18;
    const upStartX = CONFIG.WIDTH / 2 - (upgrades.length * upCardW + (upgrades.length - 1) * gap) / 2;

    upgrades.forEach((upg, i) => {
      const bx = upStartX + i * (upCardW + gap);
      const idx = skinOrder.length + i;
      const selected = idx === selectedIdx;
      const owned = (upg.key === 'DOUBLE_GUN' && upgradeDoubleGun);

      ctx.fillStyle = selected ? upg.color + '18' : '#07070f';
      ctx.fillRect(bx, upCardY, upCardW, upCardH);
      ctx.strokeStyle = owned ? '#ffffff' : selected ? upg.color : '#2a2a44';
      ctx.lineWidth = owned ? 3 : selected ? 2 : 1;
      ctx.strokeRect(bx, upCardY, upCardW, upCardH);

      // Double gun icon: two small bullets
      const iconX = bx + 28;
      const iconY = upCardY + upCardH / 2;
      ctx.fillStyle = upg.color;
      ctx.fillRect(iconX - 3, iconY - 12, 3, 14);
      ctx.fillRect(iconX + 1, iconY - 12, 3, 14);

      text(ctx, upg.label, bx + upCardW / 2 + 10, upCardY + 20, { color: upg.color, size: 9 });
      text(ctx, upg.desc, bx + upCardW / 2 + 10, upCardY + 38, { color: '#666688', size: 7 });

      if (owned) {
        text(ctx, 'ACTIVE', bx + upCardW / 2 + 10, upCardY + 56, { color: '#888899', size: 8 });
      } else if (selected) {
        const canBuy = coinCount >= upg.price;
        const btnLabel = canBuy ? `BUY ↵  ${upg.price} COINS` : `NEED ${upg.price - coinCount} MORE`;
        const btnColor = canBuy ? '#ffdd00' : '#554433';
        text(ctx, btnLabel, bx + upCardW / 2 + 10, upCardY + 56, { color: btnColor, size: 7 });
      } else {
        text(ctx, `${upg.price} COINS`, bx + upCardW / 2 + 10, upCardY + 56, {
          color: coinCount >= upg.price ? '#ffdd00' : '#774433', size: 7,
        });
      }
    });

    // Controls hint
    text(ctx, '← →  SELECT      ENTER  BUY/EQUIP      SPACE  CONTINUE', CONFIG.WIDTH / 2, CONFIG.HEIGHT - 28, {
      color: '#444466',
      size: 7,
    });
  }

  // Stars background
  function createStars() {
    return Array.from({ length: CONFIG.STAR_COUNT }, () => ({
      x: Math.random() * CONFIG.WIDTH,
      y: Math.random() * CONFIG.HEIGHT,
      size: Math.random() < 0.1 ? 2 : 1,
      brightness: 0.3 + Math.random() * 0.7,
      twinkleSpeed: 1 + Math.random() * 3,
      twinkleOffset: Math.random() * Math.PI * 2,
    }));
  }

  function drawStars(ctx, stars) {
    const t = Date.now() / 1000;
    for (const star of stars) {
      const alpha = star.brightness * (0.5 + 0.5 * Math.sin(t * star.twinkleSpeed + star.twinkleOffset));
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.fillRect(star.x, star.y, star.size, star.size);
    }
  }

  return {
    drawHUD,
    drawMenu,
    drawPause,
    drawLevelClear,
    drawGameOver,
    drawLeaderboard,
    drawShop,
    createStars,
    drawStars,
    text,
    loadScores,
    saveScores,
    addScore,
    isHighScore,
  };
})();
