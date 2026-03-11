'use strict';

const Sprites = (() => {
  const cache = new Map();

  function makeCanvas(w, h) {
    const c = new OffscreenCanvas(w, h);
    return { canvas: c, ctx: c.getContext('2d') };
  }

  function get(key, w, h, drawFn) {
    if (!cache.has(key)) {
      const { canvas, ctx } = makeCanvas(w, h);
      drawFn(ctx, w, h);
      cache.set(key, canvas);
    }
    return cache.get(key);
  }

  // Helper: draw pixel grid
  function pixels(ctx, grid, color, scale = 1) {
    ctx.fillStyle = color;
    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[row].length; col++) {
        if (grid[row][col]) {
          ctx.fillRect(col * scale, row * scale, scale, scale);
        }
      }
    }
  }

  // Player sprite (32x24)
  function drawPlayer(ctx) {
    const s = 2;
    const grid = [
      [0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0],
      [0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0],
      [0,0,0,0,1,1,1,1,1,1,1,0,0,0,0,0],
      [0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,0],
      [0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
      [1,1,0,1,1,1,1,1,1,1,1,1,1,0,1,1],
      [1,0,0,0,1,1,1,1,1,1,1,1,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    ];
    pixels(ctx, grid, CONFIG.PLAYER_COLOR, s);
  }

  // Enemy A (Crab) frame 0 (32x24)
  function drawEnemyA0(ctx) {
    const s = 2;
    const grid = [
      [0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0],
      [0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0],
      [0,0,1,1,1,1,1,1,1,1,1,1,0,0,0,0],
      [0,1,1,0,1,1,1,1,1,1,0,1,1,0,0,0],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
      [1,0,1,1,1,1,1,1,1,1,1,1,1,0,1,0],
      [1,0,1,0,0,0,0,0,0,0,0,0,1,0,1,0],
      [0,0,0,1,1,0,0,0,0,1,1,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    ];
    pixels(ctx, grid, CONFIG.ENEMY_TYPES.A.color, s);
  }

  // Enemy A frame 1
  function drawEnemyA1(ctx) {
    const s = 2;
    const grid = [
      [0,0,1,0,0,0,0,0,0,0,0,1,0,0,0,0],
      [1,0,0,1,0,0,0,0,0,0,1,0,0,1,0,0],
      [1,0,1,1,1,1,1,1,1,1,1,1,0,1,0,0],
      [1,1,1,0,1,1,1,1,1,1,0,1,1,1,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
      [0,0,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
      [0,0,1,0,0,0,0,0,0,0,0,0,1,0,0,0],
      [0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    ];
    pixels(ctx, grid, CONFIG.ENEMY_TYPES.A.color, s);
  }

  // Enemy B (Bug) frame 0 (28x24)
  function drawEnemyB0(ctx) {
    const s = 2;
    const grid = [
      [0,0,0,0,0,1,0,0,0,0,1,0,0,0],
      [0,0,0,0,0,0,1,0,0,1,0,0,0,0],
      [0,0,0,0,0,1,1,1,1,1,1,0,0,0],
      [0,0,0,0,1,1,0,1,1,0,1,1,0,0],
      [0,0,0,1,1,1,1,1,1,1,1,1,1,0],
      [0,0,1,1,1,1,1,1,1,1,1,1,1,1],
      [0,0,1,0,1,1,1,1,1,1,1,1,0,1],
      [0,0,1,0,0,1,0,0,0,0,1,0,0,1],
      [0,0,0,0,1,0,0,0,0,0,0,1,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    ];
    pixels(ctx, grid, CONFIG.ENEMY_TYPES.B.color, s);
  }

  // Enemy B frame 1
  function drawEnemyB1(ctx) {
    const s = 2;
    const grid = [
      [0,0,1,0,0,0,0,0,0,0,0,0,1,0],
      [1,0,0,1,0,0,0,0,0,0,0,1,0,1],
      [1,0,0,1,1,1,1,1,1,1,1,1,0,1],
      [1,1,1,1,0,1,1,1,1,0,1,1,1,1],
      [0,1,1,1,1,1,1,1,1,1,1,1,1,0],
      [0,0,1,1,1,1,1,1,1,1,1,1,0,0],
      [0,0,1,0,1,1,1,1,1,1,1,0,1,0],
      [0,0,0,0,1,0,0,0,0,1,0,0,0,0],
      [0,0,0,1,0,0,0,0,0,0,1,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    ];
    pixels(ctx, grid, CONFIG.ENEMY_TYPES.B.color, s);
  }

  // Enemy C (Alien) frame 0 (24x24)
  function drawEnemyC0(ctx) {
    const s = 2;
    const grid = [
      [0,0,0,1,0,0,0,0,0,0,0,0],
      [0,0,0,0,1,0,0,0,0,0,0,0],
      [0,0,0,1,1,1,1,1,1,0,0,0],
      [0,0,1,1,0,1,1,0,1,1,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,0],
      [0,1,0,1,1,1,1,1,1,0,1,0],
      [0,1,0,1,0,0,0,0,1,0,1,0],
      [0,0,0,0,1,0,0,1,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0],
    ];
    pixels(ctx, grid, CONFIG.ENEMY_TYPES.C.color, s);
  }

  // Enemy C frame 1
  function drawEnemyC1(ctx) {
    const s = 2;
    const grid = [
      [0,0,0,0,0,1,0,0,0,0,0,0],
      [0,0,0,0,0,0,1,0,0,0,0,0],
      [0,0,0,1,1,1,1,1,1,0,0,0],
      [0,0,1,1,0,1,1,0,1,1,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,0],
      [0,1,1,1,1,1,1,1,1,1,0,0],
      [0,0,1,0,1,0,0,1,0,1,0,0],
      [0,0,1,0,0,0,0,0,0,1,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0],
    ];
    pixels(ctx, grid, CONFIG.ENEMY_TYPES.C.color, s);
  }

  // BonusShip (48x20)
  function drawBonusShip(ctx) {
    const s = 2;
    const grid = [
      [0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,1,1,0,1,1,0,1,1,0,1,1,0,1,1,0,0,0,0,0,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
      [0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,1,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    ];
    pixels(ctx, grid, CONFIG.BONUS_SHIP_COLOR, s);
    // Add detail color
    const detail = [
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,1,0,0,1,0,0,1,0,0,1,0,0,0,0,0,0,0,0,0],
    ];
    pixels(ctx, detail, '#ff4466', s);
  }

  // Player bullet (4x14)
  function drawPlayerBullet(ctx) {
    // Core beam
    ctx.fillStyle = '#00ffff';
    ctx.fillRect(1, 0, 2, 14);
    // Glow effect
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(1, 0, 2, 4);
    ctx.fillRect(1, 10, 2, 4);
  }

  // Enemy bullet (4x12)
  function drawEnemyBullet(ctx) {
    ctx.fillStyle = '#ff4444';
    // Zigzag shape
    ctx.fillRect(0, 0, 2, 3);
    ctx.fillRect(2, 3, 2, 3);
    ctx.fillRect(0, 6, 2, 3);
    ctx.fillRect(2, 9, 2, 3);
  }

  // Ghost skin (32x24) — pale blue, wavy tail, glowing eyes
  function drawPlayerGhost(ctx) {
    const s = 2;
    const body = [
      [0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0],
      [0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0],
      [0,0,0,0,1,1,1,1,1,1,1,0,0,0,0,0],
      [0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,0],
      [0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
      [1,1,0,1,1,1,1,1,1,1,1,1,1,0,1,1],
      [1,0,0,0,1,1,1,1,1,1,1,1,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [0,1,0,1,0,0,0,0,0,0,0,0,1,0,1,0], // wavy ghost tail
    ];
    pixels(ctx, body, '#bbddff', s);
    // Eye sockets
    ctx.fillStyle = '#223366';
    ctx.fillRect(5*s, 7*s, 2*s, 2*s);
    ctx.fillRect(9*s, 7*s, 2*s, 2*s);
    // Eye shine
    ctx.fillStyle = '#eef8ff';
    ctx.fillRect(5*s, 7*s, s, s);
    ctx.fillRect(9*s, 7*s, s, s);
    // Tip glow
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(7*s, 0, s, s);
  }

  // Fire skin (32x24) — yellow tip → orange → red base
  function drawPlayerFire(ctx) {
    const s = 2;
    const tip = [
      [0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0],
    ];
    pixels(ctx, tip, '#ffee00', s);
    const mid = [
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0],
      [0,0,0,0,1,1,1,1,1,1,1,0,0,0,0,0],
      [0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,0],
      [0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
    ];
    pixels(ctx, mid, '#ff8800', s);
    const base = [
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
      [1,1,0,1,1,1,1,1,1,1,1,1,1,0,1,1],
      [1,0,0,0,1,1,1,1,1,1,1,1,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    ];
    pixels(ctx, base, '#cc2200', s);
  }

  // Duck skin (32x24) — yellow body, orange beak, dark eye, red wing tips
  function drawPlayerDuck(ctx) {
    const s = 2;
    const body = [
      [0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0],
      [0,0,0,0,0,1,1,1,1,1,0,0,0,0,0,0],
      [0,0,0,0,1,1,1,1,1,1,1,0,0,0,0,0],
      [0,0,0,1,1,1,1,1,1,1,1,1,0,0,0,0],
      [0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
      [1,1,0,1,1,1,1,1,1,1,1,1,1,0,1,1],
      [1,0,0,0,1,1,1,1,1,1,1,1,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    ];
    pixels(ctx, body, '#ffdd00', s);
    // Orange beak at nose tip
    ctx.fillStyle = '#ff8800';
    ctx.fillRect(5*s, 0, 5*s, s);
    ctx.fillRect(6*s, s, 3*s, s);
    // Red wing accents
    ctx.fillStyle = '#ff4400';
    ctx.fillRect(2*s, 8*s, 2*s, s);
    ctx.fillRect(12*s, 8*s, 2*s, s);
    // Dark eye
    ctx.fillStyle = '#221100';
    ctx.fillRect(6*s, 4*s, s, s);
    // Eye highlight
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(6*s, 4*s, 1, 1);
  }

  // Super laser bullet (6x20)
  function drawSuperLaserBullet(ctx) {
    ctx.fillStyle = '#ff44ff';
    ctx.fillRect(0, 0, 6, 20);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(1, 0, 4, 5);
    ctx.fillRect(1, 15, 4, 5);
    ctx.fillStyle = '#dd88ff';
    ctx.fillRect(2, 5, 2, 10);
  }

  // Spread bullet (3x10)
  function drawSpreadBullet(ctx) {
    ctx.fillStyle = '#ffaa00';
    ctx.fillRect(0, 0, 3, 10);
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(0, 0, 3, 3);
  }

  // Swarm Drone (20x20) — small purple minion
  function drawSwarmDrone(ctx) {
    const s = 2;
    const grid = [
      [0,0,1,1,1,1,1,1,0,0],
      [0,1,1,0,1,1,0,1,1,0],
      [1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1],
      [0,1,1,1,1,1,1,1,1,0],
      [0,0,1,0,1,1,0,1,0,0],
      [0,0,0,1,0,0,1,0,0,0],
      [0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0],
    ];
    pixels(ctx, grid, CONFIG.SWARM_DRONE_COLOR, s);
    // Eye glow
    ctx.fillStyle = '#ff44cc';
    ctx.fillRect(2 * s, 1 * s, s, s);
    ctx.fillRect(6 * s, 1 * s, s, s);
  }

  // Swarm Queen body grid (20 cols × 15 rows, scale 4 → 80×60)
  function _queenBodyGrid() {
    return [
      [0,0,0,0,0,0,1,0,0,0,0,0,0,1,0,0,0,0,0,0],  // antennae tips
      [0,0,0,0,0,1,1,1,0,0,0,0,1,1,1,0,0,0,0,0],
      [0,0,0,0,1,1,1,1,1,0,0,1,1,1,1,1,0,0,0,0],
      [0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0],  // body top
      [0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
      [1,1,1,1,0,0,1,1,1,1,1,1,1,1,0,0,1,1,1,1],  // eye sockets
      [1,1,1,1,0,0,1,1,1,1,1,1,1,1,0,0,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],  // mid section
      [1,1,1,1,1,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1],  // belly slit
      [1,1,1,1,1,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],  // lower section
      [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
      [0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0],  // legs
      [0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0],
    ];
  }

  function _drawQueenBase(ctx) {
    const s = 4;
    pixels(ctx, _queenBodyGrid(), '#cc22aa', s);
    // Eyes
    ctx.fillStyle = '#ff66dd';
    ctx.fillRect(4 * s, 6 * s, 2 * s, 2 * s);
    ctx.fillRect(14 * s, 6 * s, 2 * s, 2 * s);
    ctx.fillStyle = '#ffccee';
    ctx.fillRect(4 * s, 6 * s, s, s);
    ctx.fillRect(14 * s, 6 * s, s, s);
    // Antenna tips
    ctx.fillStyle = '#ff88ff';
    ctx.fillRect(6 * s, 0, s, s);
    ctx.fillRect(13 * s, 0, s, s);
  }

  // Swarm Queen — invulnerable (armored belly)
  function drawSwarmQueenClosed(ctx) {
    const s = 4;
    _drawQueenBase(ctx);
    // Armored belly
    ctx.fillStyle = '#770033';
    ctx.fillRect(6 * s, 9 * s, 8 * s, 2 * s);
    // Armor rivets
    ctx.fillStyle = '#aa0055';
    for (let i = 0; i < 4; i++) {
      ctx.fillRect((7 + i * 2) * s, 9 * s + s, s, s / 2);
    }
  }

  // Swarm Queen — vulnerable (glowing open belly)
  function drawSwarmQueenOpen(ctx) {
    const s = 4;
    _drawQueenBase(ctx);
    // Glowing belly core
    const cx = 10 * s;
    const cy = 9 * s + s;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 5 * s);
    grad.addColorStop(0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.35, 'rgba(255,136,255,0.85)');
    grad.addColorStop(1, 'rgba(255,68,204,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, 5 * s, 0, Math.PI * 2);
    ctx.fill();
  }

  // Shield base shape (64x48)
  function drawShieldBase(ctx) {
    const s = 2;
    // Classic bunker shape
    const grid = [
      [0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0],
      [0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
      [0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1],
      [1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1],
      [1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1],
      [1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1],
    ];
    pixels(ctx, grid, CONFIG.SHIELD_COLOR, s);
  }

  // Dreadnought boss body (48×18 pixel grid, scale 4 → 192×72)
  function _drawDreadnought(ctx) {
    const s = 4;
    const body = [
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0],
      [0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0],
      [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,0,0,1,1,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,1,1,0,0,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
      [0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
      [0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0],
    ];
    pixels(ctx, body, '#334466', s);

    // Cyan running lights / detail panels
    const detail = [
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0],
      [0,0,1,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,1,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
      [0,0,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,0,0],
    ];
    pixels(ctx, detail, '#00ccff', s);

    // Gun barrel tips (muzzle flash slots) — slightly brighter
    ctx.fillStyle = '#0099cc';
    for (const col of [6, 14, 26, 34]) {
      ctx.fillRect(col * s, 15 * s, s, 3 * s);
    }
  }

  // Fortress body (50×16 grid, scale 4 → 200×64)
  function _drawFortressBody(ctx) {
    const s = 4;
    const W = 50, H = 16;
    const grid = [];
    for (let r = 0; r < H; r++) {
      const row = [];
      for (let c = 0; c < W; c++) {
        if (r === 0) {
          row.push(Math.floor(c / 2) % 2 === 0 ? 1 : 0); // battlements: alternating 2-wide
        } else if (r >= 5 && r <= 10 && c >= 21 && c <= 28) {
          row.push(0); // central window
        } else {
          row.push(1);
        }
      }
      grid.push(row);
    }
    pixels(ctx, grid, CONFIG.FORTRESS_COLOR, s);
    // Horizontal panel stripes
    ctx.fillStyle = '#556677';
    for (const r of [3, 8, 12]) {
      ctx.fillRect(2 * s, r * s, (W - 4) * s, s);
    }
    // Window frame highlights
    ctx.fillStyle = '#aabbcc';
    ctx.fillRect(20 * s, 4 * s, 10 * s, s); // top
    ctx.fillRect(20 * s, 11 * s, 10 * s, s); // bottom
    ctx.fillRect(20 * s, 4 * s, s, 8 * s); // left
    ctx.fillRect(29 * s, 4 * s, s, 8 * s); // right
    // Dark window interior
    ctx.fillStyle = '#0a0e14';
    ctx.fillRect(21 * s, 5 * s, 8 * s, 6 * s);
  }

  // Fortress turret (7×7 grid, scale 4 → 28×28)
  function _drawFortressTurret(ctx) {
    const s = 4;
    const grid = [
      [0,1,1,1,1,1,0],
      [1,1,1,1,1,1,1],
      [1,0,1,1,1,0,1],
      [1,1,1,1,1,1,1],
      [0,1,1,1,1,1,0],
      [0,0,0,1,0,0,0],
      [0,0,0,1,0,0,0],
    ];
    pixels(ctx, grid, CONFIG.FORTRESS_TURRET_COLOR, s);
    // Loophole dark slots
    ctx.fillStyle = '#223344';
    ctx.fillRect(1 * s, 2 * s, s, s);
    ctx.fillRect(5 * s, 2 * s, s, s);
  }

  // Fortress core (9×9 grid, scale 4 → 36×36) — octagon with radial gradient
  function _drawFortressCore(ctx) {
    const s = 4;
    const W = 9, H = 9;
    const grid = [
      [0,0,1,1,1,1,1,0,0],
      [0,1,1,1,1,1,1,1,0],
      [1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1],
      [1,1,1,1,1,1,1,1,1],
      [0,1,1,1,1,1,1,1,0],
      [0,0,1,1,1,1,1,0,0],
    ];
    const cx = W * s / 2;
    const cy = H * s / 2;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, W * s / 2);
    grad.addColorStop(0, '#ffcc00');
    grad.addColorStop(0.5, '#ff8800');
    grad.addColorStop(1, '#cc4400');
    ctx.fillStyle = grad;
    for (let r = 0; r < H; r++) {
      for (let c = 0; c < W; c++) {
        if (grid[r][c]) ctx.fillRect(c * s, r * s, s, s);
      }
    }
    // Bright center highlight
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillRect(3 * s, 3 * s, 3 * s, 3 * s);
  }

  // Hunter boss (16×10 grid, scale 3 → 48×30)
  function _drawHunter(ctx) {
    const s = 3;
    const grid = [
      [0,0,0,0,0,0,0,1,1,0,0,0,0,0,0,0],
      [0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0],
      [0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0],
      [0,0,1,1,1,1,1,1,1,1,1,1,1,1,0,0],
      [0,1,1,1,0,0,1,1,1,1,0,0,1,1,1,0],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,0],
      [0,0,1,1,0,0,1,1,1,1,0,0,1,1,0,0],
      [0,0,0,0,0,0,1,1,1,1,0,0,0,0,0,0],
      [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0],
    ];
    pixels(ctx, grid, CONFIG.HUNTER_COLOR, s);
    ctx.fillStyle = '#ff2244';
    ctx.fillRect(4*s, 3*s, s, s);
    ctx.fillRect(11*s, 3*s, s, s);
    ctx.fillStyle = '#ffaa00';
    ctx.fillRect(5*s, 4*s, s, s);
    ctx.fillRect(10*s, 4*s, s, s);
    ctx.fillStyle = '#ff4400';
    ctx.fillRect(2*s, 7*s, 2*s, s);
    ctx.fillRect(6*s, 8*s, 4*s, s);
    ctx.fillRect(12*s, 7*s, 2*s, s);
  }

  // Dreadnought laser beam — drawn directly to game ctx (not cached)
  function drawDreadnoughtLaser(ctx, dn) {
    if (!dn.laser) return;
    const lx = dn.laser.x;
    const top = dn.bottom;
    const bot = CONFIG.HEIGHT;
    const hw = CONFIG.DREADNOUGHT_LASER_WIDTH / 2;

    if (dn.laser.charging) {
      const p = dn.laser.chargeTimer / CONFIG.DREADNOUGHT_LASER_CHARGE;
      // Gathering energy — narrow pulsing beam
      ctx.save();
      ctx.globalAlpha = 0.3 + p * 0.4;
      const grad = ctx.createLinearGradient(lx, top, lx, top + (bot - top) * p);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.4, '#00ccff');
      grad.addColorStop(1, 'rgba(0,100,180,0)');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 3 + p * 4;
      ctx.beginPath();
      ctx.moveTo(lx, top);
      ctx.lineTo(lx, top + (bot - top) * p);
      ctx.stroke();
      ctx.restore();
    } else if (dn.laser.firing) {
      const p = dn.laser.fireTimer / CONFIG.DREADNOUGHT_LASER_FIRE;
      const alpha = 1 - p * 0.5;
      ctx.save();
      // Outer glow
      ctx.globalAlpha = alpha * 0.35;
      ctx.fillStyle = '#00ccff';
      ctx.fillRect(lx - hw * 2, top, hw * 4, bot - top);
      // Core beam
      ctx.globalAlpha = alpha;
      const grad = ctx.createLinearGradient(lx, top, lx, bot);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.1, '#88eeff');
      grad.addColorStop(1, 'rgba(0,160,220,0.2)');
      ctx.fillStyle = grad;
      ctx.fillRect(lx - hw, top, hw * 2, bot - top);
      // Bright core line
      ctx.globalAlpha = alpha * 0.9;
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(lx - 2, top, 4, bot - top);
      ctx.restore();
    }
  }

  return {
    player: () => get('player', 32, 24, drawPlayer),
    playerSkin: (skin) => {
      switch (skin) {
        case 'GHOST': return get('playerGhost', 32, 24, drawPlayerGhost);
        case 'FIRE':  return get('playerFire',  32, 24, drawPlayerFire);
        case 'DUCK':  return get('playerDuck',  32, 24, drawPlayerDuck);
        default:      return get('player',       32, 24, drawPlayer);
      }
    },
    enemyA: (frame) => get('enemyA' + frame, 32, 24, frame === 0 ? drawEnemyA0 : drawEnemyA1),
    enemyB: (frame) => get('enemyB' + frame, 28, 24, frame === 0 ? drawEnemyB0 : drawEnemyB1),
    enemyC: (frame) => get('enemyC' + frame, 24, 24, frame === 0 ? drawEnemyC0 : drawEnemyC1),
    bonusShip: () => get('bonusShip', 48, 20, drawBonusShip),
    playerBullet: () => get('playerBullet', 4, 14, drawPlayerBullet),
    enemyBullet: () => get('enemyBullet', 4, 12, drawEnemyBullet),
    superLaserBullet: () => get('superLaserBullet', 6, 20, drawSuperLaserBullet),
    spreadBullet: () => get('spreadBullet', 3, 10, drawSpreadBullet),
    shieldBase: () => get('shieldBase', 64, 48, drawShieldBase),
    swarmDrone: () => get('swarmDrone', 20, 20, drawSwarmDrone),
    swarmQueenClosed: () => get('swarmQueenClosed', 80, 60, drawSwarmQueenClosed),
    swarmQueenOpen: () => get('swarmQueenOpen', 80, 60, drawSwarmQueenOpen),
    dreadnought: () => get('dreadnought', 192, 72, _drawDreadnought),
    dreadnoughtLaser: (ctx, dn) => drawDreadnoughtLaser(ctx, dn),
    fortressBody:   () => get('fortressBody',   200, 64, _drawFortressBody),
    fortressTurret: () => get('fortressTurret',  28, 28, _drawFortressTurret),
    fortressCore:   () => get('fortressCore',    36, 36, _drawFortressCore),
    hunter: () => get('hunter', 48, 30, _drawHunter),
  };
})();
