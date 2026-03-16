'use strict';

// Portrait mobile detection — executed at load time before the DOM is ready.
// 480×680 fills ~80% of a phone screen; 800×600 fills ~35%.
const _MOBILE_PORTRAIT = ('ontouchstart' in window || navigator.maxTouchPoints > 0)
  && window.innerWidth < window.innerHeight
  && window.innerWidth < 700;

const _GW = _MOBILE_PORTRAIT ? 480 : 800;
const _GH = _MOBILE_PORTRAIT ? 680 : 600;
const _SX = _GW / 800;   // 0.6  on portrait, 1.0 on desktop
const _SY = _GH / 600;   // 1.133 on portrait, 1.0 on desktop
const _px = v => Math.round(v * _SX);
const _py = v => Math.round(v * _SY);

const CONFIG = {
  // Canvas
  WIDTH: _GW,
  HEIGHT: _GH,
  PORTRAIT_MOBILE: _MOBILE_PORTRAIT,

  // Player
  PLAYER_SPEED: 220,
  PLAYER_BULLET_COOLDOWN: 300,
  PLAYER_LIVES: 3,
  PLAYER_INVINCIBILITY_DURATION: 2000,
  PLAYER_Y: _py(540),
  PLAYER_COLOR: '#00ff88',

  // Enemy grid
  ENEMY_COLS: 11,
  ENEMY_ROWS: 5,
  ENEMY_START_X: _px(60),
  ENEMY_START_Y: _py(80),
  ENEMY_SPACING_X: _px(60),
  ENEMY_SPACING_Y: _py(50),
  ENEMY_STEP_DOWN: _py(20),
  ENEMY_BASE_SPEED: 60,       // px/sec horizontal
  ENEMY_ANIM_INTERVAL: 500,   // ms between animation frames

  // Enemy bullets
  ENEMY_BULLET_SPEED: 200,
  ENEMY_SHOOT_INTERVAL_BASE: 1500, // ms base interval

  // Enemy types
  ENEMY_TYPES: {
    C: { rows: [0],      points: 40, color: '#cc44ff', width: 24, height: 24 },
    B: { rows: [1, 2],   points: 20, color: '#ff9900', width: 28, height: 24 },
    A: { rows: [3, 4],   points: 10, color: '#ff4466', width: 32, height: 24 },
  },

  // Bonus ship
  BONUS_SHIP_INTERVAL_MIN: 25000,
  BONUS_SHIP_INTERVAL_MAX: 30000,
  BONUS_SHIP_SPEED: 150,
  BONUS_SHIP_Y: _py(50),
  BONUS_SHIP_POINTS: [50, 100, 150, 300],
  BONUS_SHIP_COLOR: '#ffdd00',

  // Bullets
  PLAYER_BULLET_SPEED: 500,
  PLAYER_BULLET_COLOR: '#00ffff',
  ENEMY_BULLET_COLOR: '#ff4444',

  // Shields
  SHIELD_COUNT: 4,
  SHIELD_Y: _py(460),
  SHIELD_WIDTH: 64,
  SHIELD_HEIGHT: 48,
  SHIELD_COLOR: '#00ff88',
  SHIELD_HIT_RADIUS: 4,

  // Particles
  PARTICLE_COUNT_ENEMY: 8,
  PARTICLE_COUNT_PLAYER: 12,
  PARTICLE_LIFETIME: 600,
  PARTICLE_SPEED_MIN: 40,
  PARTICLE_SPEED_MAX: 120,

  // Stars background
  STAR_COUNT: 100,

  // Per-wave difficulty scaling
  DIFFICULTY: [
    { level: 1, speedMult: 1.0, shootInterval: 1500 },
    { level: 2, speedMult: 1.3, shootInterval: 1200 },
    { level: 3, speedMult: 1.6, shootInterval: 1000 },
    { level: 4, speedMult: 2.0, shootInterval: 800  },
    { level: 5, speedMult: 2.5, shootInterval: 600  },
    { level: 6, speedMult: 3.0, shootInterval: 500  },
  ],

  // Global difficulty modes (selected in menu)
  DIFFICULTY_MODES: [
    { name: 'EASY',   color: '#00ff88', speedScale: 0.6,  shootScale: 1.8, stepScale: 0.4 },
    { name: 'NORMAL', color: '#ffdd00', speedScale: 1.0,  shootScale: 1.0, stepScale: 1.0 },
    { name: 'HARD',   color: '#ff4466', speedScale: 1.7,  shootScale: 0.5, stepScale: 1.0 },
  ],

  // Leaderboard
  LEADERBOARD_KEY: 'galaxy_invasion_scores',
  LEADERBOARD_MAX: 10,

  // Skins shop
  SKIN_ORDER: ['DEFAULT', 'GHOST', 'FIRE', 'DUCK'],
  SKINS: {
    DEFAULT: { label: 'DEFAULT', price: 0,  color: '#00ff88', desc: 'Classic fighter' },
    GHOST:   { label: 'GHOST',   price: 20, color: '#aaddff', desc: 'Spectral apparition' },
    FIRE:    { label: 'FIRE',    price: 20, color: '#ff8800', desc: 'Scorching hot' },
    DUCK:    { label: 'DUCK',    price: 20, color: '#ffdd00', desc: 'Quack! Quack!' },
  },

  // Coins
  COIN_FALL_SPEED: 65,
  COIN_SIZE: 10,
  COIN_POINTS: 25,
  COIN_DROP_CHANCE: 0.4,        // 40% chance per enemy
  COIN_LIFE_BONUS_AT: 10,       // every 10 coins = +1 life

  // Combo mechanic
  COMBO_TIMEOUT: 2000,          // ms between kills to keep combo alive

  // Bomb super weapon
  BOMB_CHARGE_TIME: 5000,              // ms to fully charge
  BOMB_RADIUS: _py(360),               // 60% of HEIGHT
  BOMB_BLAST_DURATION: 700,            // ms explosion animation

  // Power-ups
  POWERUP_FALL_SPEED: 90,
  POWERUP_SPAWN_INTERVAL_MIN: 8000,
  POWERUP_SPAWN_INTERVAL_MAX: 14000,
  POWERUP_DURATION: 10000,
  POWERUP_SIZE: 22,

  // Swarm Queen boss
  SWARM_QUEEN_HP_BASE: 15,
  SWARM_QUEEN_HP_PER_LEVEL: 3,
  SWARM_QUEEN_SHOOT_INTERVAL: 2000,
  SWARM_QUEEN_SPAWN_INTERVAL: 4000,
  SWARM_QUEEN_VULN_CYCLE: 2000,
  SWARM_QUEEN_VULN_DURATION: 500,
  SWARM_QUEEN_POINTS: 500,
  SWARM_QUEEN_COLOR: '#ff44cc',
  SWARM_DRONE_COLOR: '#aa44ff',
  SWARM_DRONE_POINTS: 15,
  SWARM_DRONE_SPEED: 80,

  // Dreadnought boss
  DREADNOUGHT_HP_BASE: 60,
  DREADNOUGHT_HP_PER_LEVEL: 12,
  DREADNOUGHT_SPEED_P1: 40,
  DREADNOUGHT_SPEED_P2: 70,
  DREADNOUGHT_SPEED_P3: 110,
  DREADNOUGHT_SHOOT_INTERVAL: 1800,
  DREADNOUGHT_LASER_INTERVAL: 7000,
  DREADNOUGHT_LASER_CHARGE: 800,
  DREADNOUGHT_LASER_FIRE: 1000,
  DREADNOUGHT_LASER_WIDTH: 28,
  DREADNOUGHT_POINTS: 1000,
  DREADNOUGHT_COLOR: '#334466',

  // Hunter boss
  HUNTER_HP_BASE: 25,
  HUNTER_HP_PER_LEVEL: 5,
  HUNTER_SPEED: 80,
  HUNTER_MISSILE_SPEED: 120,
  HUNTER_MISSILE_TURN_RATE: 1.8,
  HUNTER_MISSILE_INTERVAL: 3000,
  HUNTER_MINE_INTERVAL: 5000,
  HUNTER_MINE_FALL_SPEED: 60,
  HUNTER_MINE_STOP_Y: _py(350),
  HUNTER_MINE_LIFETIME: 7000,
  HUNTER_MINE_SIZE: 16,
  HUNTER_POINTS: 800,
  HUNTER_COLOR: '#550011',
  HUNTER_MINE_COLOR: '#ff2244',

  // Fortress boss
  FORTRESS_TURRET_HP_BASE: 10,
  FORTRESS_TURRET_HP_PER_LEVEL: 2,
  FORTRESS_CORE_HP_BASE: 40,
  FORTRESS_CORE_HP_PER_LEVEL: 8,
  FORTRESS_TURRET_SHOOT_INTERVAL: 2000,
  FORTRESS_CORE_SHOOT_INTERVAL: 1200,
  FORTRESS_TURRET_POINTS: 100,
  FORTRESS_POINTS: 1500,
  FORTRESS_COLOR: '#334455',
  FORTRESS_TURRET_COLOR: '#667788',
  FORTRESS_CORE_COLOR: '#ff8800',

  // Weapon types
  WEAPON_TYPES: {
    BASIC:       { color: '#00ffff', label: 'BASIC',      cooldown: 300 },
    SUPER_LASER: { color: '#ff44ff', label: 'SUPERLASER', cooldown: 180 },
    SPREAD:      { color: '#ffaa00', label: 'SPREAD x5',  cooldown: 380 },
  },

  // Shop upgrades (permanent for current game session)
  SHOP_UPGRADES: [
    { key: 'DOUBLE_GUN', label: 'DOUBLE GUN', desc: 'Fire twin bullets', price: 10, color: '#44ffcc' },
  ],
};
