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
  };
})();
