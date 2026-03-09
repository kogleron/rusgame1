'use strict';

const Background = (() => {
  const W = CONFIG.WIDTH;
  const H = CONFIG.HEIGHT;
  const TEX_H = H * 2;

  // ─── Theme definitions ────────────────────────────────────────────────────────
  // nebulaA/B: arrays of [r, g, b, maxAlpha] colour stops
  // base: [topHex, bottomHex] gradient for the sky
  // planet: body gradient colours + atmosphere tint + band colour
  // deathStar: true → replace planet with Death Star object
  const THEMES = [
    {
      name: 'PURPLE VOID',  color: '#8844ee',
      base: ['#020209', '#010107'],
      nebulaA: [[55, 0, 130, 0.11], [0, 25, 90, 0.09], [75, 0, 110, 0.10]],
      nebulaB: [[95, 0, 55,  0.07], [0, 60, 110, 0.06], [30, 0, 90, 0.06]],
      planet: { c1: '#1e4f9e', c2: '#0d2660', c3: '#020510', band: '#6699ff', atm: '30,100,255' },
    },
    {
      name: 'RED NEBULA',   color: '#ff4422',
      base: ['#090201', '#070101'],
      nebulaA: [[140, 20, 0,  0.11], [110, 0,  20, 0.09], [130, 45, 0, 0.10]],
      nebulaB: [[85,  10, 0,  0.07], [65,  0,  30, 0.06], [105, 30, 0, 0.06]],
      planet: { c1: '#9e2a1e', c2: '#601010', c3: '#100202', band: '#ff8866', atm: '255,80,30' },
    },
    {
      name: 'TEAL OCEAN',   color: '#00ccaa',
      base: ['#010908', '#010706'],
      nebulaA: [[0, 110, 100, 0.11], [0,  80,  60, 0.09], [0, 130,  90, 0.10]],
      nebulaB: [[0,  65,  80, 0.07], [0,  95, 115, 0.06], [0,  55,  70, 0.06]],
      planet: { c1: '#1e9e6a', c2: '#0d603a', c3: '#021008', band: '#66ffcc', atm: '30,200,150' },
    },
    {
      name: 'GOLDEN STORM', color: '#ffaa00',
      base: ['#080601', '#060401'],
      nebulaA: [[145, 95,  0, 0.10], [125, 60,  0, 0.09], [105, 105, 0, 0.09]],
      nebulaB: [[105, 55,  0, 0.07], [ 85, 85,  0, 0.06], [125,  45, 10, 0.06]],
      planet: { c1: '#9e7a1e', c2: '#604010', c3: '#100801', band: '#ffdd66', atm: '255,180,30' },
    },
    {
      name: 'ROSE COSMOS',  color: '#ee44aa',
      base: ['#080105', '#060104'],
      nebulaA: [[135, 0, 100, 0.11], [105, 0,  80, 0.09], [ 80, 0, 125, 0.10]],
      nebulaB: [[115, 20, 90, 0.07], [ 95, 0,  60, 0.06], [125, 45, 105, 0.06]],
      planet: { c1: '#9e1e7a', c2: '#600d4a', c3: '#100208', band: '#ff66cc', atm: '200,30,150' },
    },
    {
      name: 'ICE GIANTS',   color: '#44aaff',
      base: ['#010208', '#010106'],
      nebulaA: [[  0, 40, 135, 0.11], [20, 20, 115, 0.09], [  0,  65, 105, 0.10]],
      nebulaB: [[  0, 85, 145, 0.07], [10, 55, 105, 0.06], [  0,  65, 125, 0.06]],
      planet: { c1: '#1e6a9e', c2: '#0d3a60', c3: '#020810', band: '#66ccff', atm: '30,150,255' },
    },
    {
      name: 'TOXIC SWAMP',  color: '#88dd00',
      base: ['#020801', '#010601'],
      nebulaA: [[20, 130,  0, 0.10], [60, 110, 0, 0.09], [10, 100, 30, 0.10]],
      nebulaB: [[30,  80, 10, 0.07], [50,  95, 0, 0.06], [20,  70, 40, 0.06]],
      planet: { c1: '#4a9e1e', c2: '#2a600d', c3: '#051002', band: '#aaff44', atm: '100,220,30' },
    },
    {
      name: 'DEATH STAR',   color: '#aaaacc',
      base: ['#000002', '#000001'],
      nebulaA: [[55, 55, 70, 0.06], [35, 35, 50, 0.05], [65, 65, 80, 0.05]],
      nebulaB: [[25, 25, 38, 0.04], [40, 40, 55, 0.04], [30, 30, 44, 0.03]],
      deathStar: true,
    },
    {
      name: 'JUNGLE WORLD', color: '#44cc22',
      base: ['#010602', '#010401'],
      nebulaA: [[8, 50, 5, 0.07], [5, 38, 3, 0.06], [12, 62, 8, 0.07]],
      nebulaB: [[6, 32, 4, 0.05], [10, 52, 6, 0.05], [4, 28, 3, 0.04]],
      junglePlanet: true,
    },
  ];

  let _currentIdx  = -1;
  let _nebulaA     = null;
  let _nebulaB     = null;
  let _planet       = null;
  let _deathStar    = null;
  let _junglePlanet = null;
  let _baseColors  = THEMES[0].base;
  let _scrollA     = 0;
  let _scrollB     = 0;

  // ─── Nebula builder ───────────────────────────────────────────────────────────

  function _buildNebula(colorStops, blobCount) {
    const c = new OffscreenCanvas(W, TEX_H);
    const ctx = c.getContext('2d');
    for (let i = 0; i < blobCount; i++) {
      const cx = Math.random() * W;
      const cy = Math.random() * TEX_H;
      const rx = 70 + Math.random() * 150;
      const ry = 35 + Math.random() * 90;
      const angle = Math.random() * Math.PI;
      const [r, g, b, maxA] = colorStops[Math.floor(Math.random() * colorStops.length)];
      const radius = Math.max(rx, ry);
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
      grad.addColorStop(0,   `rgba(${r},${g},${b},${maxA})`);
      grad.addColorStop(0.5, `rgba(${r},${g},${b},${maxA * 0.4})`);
      grad.addColorStop(1,   `rgba(${r},${g},${b},0)`);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.scale(rx / radius, ry / radius);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    return c;
  }

  // ─── Planet builder ───────────────────────────────────────────────────────────

  function _buildPlanet(cfg) {
    const D = 100;
    const r = D / 2;

    const bodyC = new OffscreenCanvas(D, D);
    const bCtx = bodyC.getContext('2d');
    bCtx.beginPath();
    bCtx.arc(r, r, r, 0, Math.PI * 2);
    bCtx.clip();
    const bodyGrad = bCtx.createRadialGradient(r * 0.55, r * 0.35, 2, r, r, r);
    bodyGrad.addColorStop(0,    cfg.c1);
    bodyGrad.addColorStop(0.45, cfg.c2);
    bodyGrad.addColorStop(1,    cfg.c3);
    bCtx.fillStyle = bodyGrad;
    bCtx.fillRect(0, 0, D, D);
    bCtx.globalAlpha = 0.10;
    for (let i = 0; i < 4; i++) {
      const by = D * (0.25 + i * 0.15);
      const bw = D * (0.75 - Math.abs(i - 1.5) * 0.1);
      bCtx.fillStyle = cfg.band;
      bCtx.beginPath();
      bCtx.ellipse(r, by, bw / 2, 5, 0, 0, Math.PI * 2);
      bCtx.fill();
    }
    bCtx.globalAlpha = 1;
    const shadow = bCtx.createLinearGradient(r * 1.1, 0, D, 0);
    shadow.addColorStop(0, 'rgba(0,0,0,0)');
    shadow.addColorStop(1, 'rgba(0,0,0,0.82)');
    bCtx.fillStyle = shadow;
    bCtx.fillRect(0, 0, D, D);

    const RIM = D + 16;
    const rimC = new OffscreenCanvas(RIM, RIM);
    const rCtx = rimC.getContext('2d');
    const rimGrad = rCtx.createRadialGradient(RIM / 2, RIM / 2, r - 2, RIM / 2, RIM / 2, r + 8);
    rimGrad.addColorStop(0,   `rgba(${cfg.atm},0.22)`);
    rimGrad.addColorStop(0.6, `rgba(${cfg.atm},0.08)`);
    rimGrad.addColorStop(1,   `rgba(${cfg.atm},0)`);
    rCtx.fillStyle = rimGrad;
    rCtx.beginPath();
    rCtx.arc(RIM / 2, RIM / 2, r + 8, 0, Math.PI * 2);
    rCtx.fill();

    return { body: bodyC, rim: rimC, D };
  }

  // ─── Death Star builder (pixel art) ─────────────────────────────────────────
  //
  //  Internal grid: SIZE × SIZE pixels, each rendered as SCALE × SCALE screen pixels.
  //  At SIZE=70, SCALE=6 → each "pixel" = 6 × 6 px → clearly chunky pixel art.
  //
  function _buildDeathStar() {
    const SIZE  = 70;    // internal pixel grid
    const SCALE = 6;     // screen pixels per internal pixel → D = 420 px
    const D     = SIZE * SCALE;
    const R     = SIZE / 2;   // = 35

    // ── Colour palette ────────────────────────────────────────────────────────
    //  0         transparent / outside sphere
    //  1 … 9    sphere shades, darkest → brightest
    // 10 … 12  trench (floor / inner-wall / ledge)
    // 13 … 18  dish zones (deepest cavity → rim)
    // 19 … 20  emitter (core / halo)
    const PAL = [
      null,
      '#06060c', '#101020', '#1e1e30', '#2e2e44',  //  1-4  shadows
      '#424256', '#58586a', '#72727e', '#8e8e9a', '#adadb8', //  5-9  mid → highlight
      '#030308', '#0a0a16', '#151522',              // 10-12 trench
      '#010106', '#06060e', '#0c0c1a', '#161628',   // 13-16 dish (deep)
      '#222238', '#303050',                          // 17-18 dish (rim zones)
      '#ccd0ff', '#6870b8',                          // 19-20 emitter
    ];

    // Light direction (upper-left hemisphere)
    const LX = -0.53, LY = -0.38, LZ = 0.76;

    // Superlaser dish — ellipse in upper-left hemisphere (internal coords)
    const DCX = R * 0.76;   // ≈ 26.6  (left of centre)
    const DCY = R * 0.64;   // ≈ 22.4  (above centre)
    const DRX = R * 0.36;   // ≈ 12.6
    const DRY = R * 0.30;   // ≈ 10.5

    // Equatorial trench rows
    const TY0 = Math.floor(R) - 2;   // 33
    const TY1 = Math.floor(R) + 2;   // 37

    // ── Build pixel grid ──────────────────────────────────────────────────────
    const grid = new Uint8Array(SIZE * SIZE);   // default 0 = transparent

    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const cx = x + 0.5;
        const cy = y + 0.5;
        const dx = cx - R;
        const dy = cy - R;
        if (dx * dx + dy * dy > R * R) continue;   // outside sphere

        // ── Equatorial trench ───────────────────────────────────────────────
        if (y >= TY0 && y <= TY1) {
          if (y === TY0 || y === TY1) {
            grid[y * SIZE + x] = 12;               // ledge
          } else if (y === TY0 + 1 || y === TY1 - 1) {
            // Trench inner wall — periodic tower blocks for detail
            grid[y * SIZE + x] = (x % 8 < 3) ? 12 : 11;
          } else {
            grid[y * SIZE + x] = 10;               // trench floor
          }
          continue;
        }

        // ── Superlaser dish ─────────────────────────────────────────────────
        const ddx  = (cx - DCX) / DRX;
        const ddy  = (cy - DCY) / DRY;
        const dd2  = ddx * ddx + ddy * ddy;
        if (dd2 <= 1.0) {
          const dd = Math.sqrt(dd2);

          // 4-way spoke pattern in dish (cardinal directions)
          const spokeAbs = Math.abs(Math.sin(2 * Math.atan2(ddy, ddx)));
          const isSpoke  = spokeAbs < 0.20 && dd > 0.20 && dd < 0.93;

          let ci;
          if      (dd < 0.09) ci = 19;   // emitter core
          else if (dd < 0.22) ci = 20;   // emitter halo
          else if (dd < 0.40) ci = 13;   // dish deepest
          else if (dd < 0.57) ci = 14;
          else if (dd < 0.71) ci = 15;
          else if (dd < 0.82) ci = 16;
          else if (dd < 0.91) ci = 17;
          else                ci = 18;   // dish rim

          // Spokes are one step lighter than surrounding zone
          if (isSpoke) ci = Math.min(18, ci + 1);

          grid[y * SIZE + x] = ci;
          continue;
        }

        // ── Sphere shading (Lambert) ─────────────────────────────────────────
        const nx  = dx / R;
        const ny  = dy / R;
        const nz  = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const dot = LX * nx + LY * ny + LZ * nz;

        let shade;
        if (dot < -0.42) {
          shade = 1;                                    // full shadow
        } else if (dot < -0.22) {
          // Dithered terminator edge — checkerboard between shade 1 and 2
          shade = ((x + y) & 1) ? 1 : 2;
        } else if (dot < -0.06) {
          shade = 2;
        } else {
          const t = (dot + 0.06) / 1.06;
          shade = 3 + Math.round(t * 6);
          if (shade > 9) shade = 9;
        }

        // Panel grid — 1 px wide seam every GRID_STEP internal pixels
        const GRID = 6;
        const onX = (x % GRID === 0);
        const onY = (y % GRID === 0);
        if (onX || onY)   shade = Math.max(1, shade - 1);   // line
        if (onX && onY)   shade = Math.max(1, shade - 1);   // intersection, extra dark

        grid[y * SIZE + x] = shade;
      }
    }

    // ── Render pixel grid → OffscreenCanvas ───────────────────────────────────
    const bodyC = new OffscreenCanvas(D, D);
    const bCtx  = bodyC.getContext('2d');

    let lastColor = null;
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const ci = grid[y * SIZE + x];
        if (!ci) continue;
        const col = PAL[ci];
        if (col !== lastColor) { bCtx.fillStyle = col; lastColor = col; }
        bCtx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
      }
    }

    // ── Outer glow halo (smooth — softens the hard pixel boundary) ────────────
    const HALO = D + 44;
    const haloC = new OffscreenCanvas(HALO, HALO);
    const hCtx  = haloC.getContext('2d');
    const hGrad = hCtx.createRadialGradient(
      HALO / 2, HALO / 2, R * SCALE - 8,
      HALO / 2, HALO / 2, R * SCALE + 22
    );
    hGrad.addColorStop(0,   'rgba(110, 115, 145, 0.22)');
    hGrad.addColorStop(0.5, 'rgba(70, 75, 105, 0.08)');
    hGrad.addColorStop(1,   'rgba(35, 40, 68, 0)');
    hCtx.fillStyle = hGrad;
    hCtx.beginPath();
    hCtx.arc(HALO / 2, HALO / 2, R * SCALE + 22, 0, Math.PI * 2);
    hCtx.fill();

    return { body: bodyC, halo: haloC, D, HALO };
  }

  // ─── Jungle Planet builder (pixel art) ───────────────────────────────────────
  //
  //  SIZE=70, SCALE=8 → each pixel = 8×8 px, sphere diameter = 560 px (70 % of W).
  //  Positioned with centre at (W/2, H) so only the upper hemisphere is visible,
  //  giving a looming "planet below us" curved-horizon effect.
  //  Surface texture uses a deterministic hash on the quantised normal vector:
  //  ~75 % dense jungle canopy, ~15 % savanna clearings, ~10 % rivers.
  //
  function _buildJunglePlanet() {
    const SIZE  = 70;
    const SCALE = 8;
    const D     = SIZE * SCALE;   // 560 px  (70 % of canvas width)
    const R     = SIZE / 2;       // 35 internal pixels

    // ── Colour palette ─────────────────────────────────────────────────────────
    //  0         transparent
    //  1 – 9    jungle greens  (deep shadow → bright canopy highlight)
    // 10 – 13  river blues
    // 14 – 18  clearing / savanna browns
    const PAL = [
      null,
      '#061003', '#0c1c06', '#132a0a', '#1c3c10',   //  1-4  jungle shadows
      '#28521a', '#356822', '#447e2c', '#559436',    //  5-8  jungle mid → light
      '#68aa42',                                      //  9   canopy highlight
      '#020b16', '#041828', '#062840', '#093c5c',    // 10-13 river
      '#170e05', '#271808', '#3a2610', '#523a1c',    // 14-17 clearing
      '#705228',                                      // 18   clearing bright
    ];

    const LX = -0.50, LY = -0.44, LZ = 0.74;

    // Deterministic position-based hash (no Math.random — same texture every call)
    function _th(a, b) {
      let v = ((a | 0) * 2053 + (b | 0) * 29153) | 0;
      v ^= v >> 13;
      v  = (v * 69069 + 1) | 0;
      return (v >>> 0) % 32;
    }

    const grid = new Uint8Array(SIZE * SIZE);

    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const px = x + 0.5;
        const py = y + 0.5;
        const dx = px - R;
        const dy = py - R;
        if (dx * dx + dy * dy > R * R) continue;

        const nx = dx / R;
        const ny = dy / R;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
        const dot = LX * nx + LY * ny + LZ * nz;

        // Lighting [0 … 1]
        let lightT;
        if (dot < -0.45) {
          lightT = 0;
        } else if (dot < -0.22) {
          lightT = ((x + y) & 1) * 0.13;   // dithered terminator
        } else {
          lightT = (dot + 0.22) / 1.22;
        }

        // Coarse biome hash (river / clearing / jungle)
        const qx1 = ((nx * 3 + 3) | 0) % 6;
        const qy1 = ((ny * 3 + 3) | 0) % 6;
        const qz1 = ((nz * 3 + 3) | 0) % 6;
        const biome = _th(qx1 + qz1 * 6, qy1) % 16;

        // Fine canopy detail (texture variation within jungle)
        const qx2 = ((nx * 7 + 7) | 0) % 14;
        const qy2 = ((ny * 7 + 7) | 0) % 14;
        const fine = _th(qx2 + qy2 * 14, qz1) % 4;

        let ci;
        if (biome < 2) {
          // River
          ci = 10 + Math.min(3, Math.floor(lightT * 3.5));
        } else if (biome < 5) {
          // Clearing / savanna
          ci = 14 + Math.min(4, Math.floor(lightT * 4.5));
        } else {
          // Jungle canopy — base shade + ±1 texture variation
          const base = Math.floor(lightT * 7);
          const vary = (fine % 3) - 1;
          ci = 1 + Math.max(0, Math.min(8, base + vary));
        }

        grid[y * SIZE + x] = ci;
      }
    }

    // ── Render pixel grid ───────────────────────────────────────────────────────
    const bodyC = new OffscreenCanvas(D, D);
    const bCtx  = bodyC.getContext('2d');
    let lastColor = null;
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const ci = grid[y * SIZE + x];
        if (!ci) continue;
        const col = PAL[ci];
        if (col !== lastColor) { bCtx.fillStyle = col; lastColor = col; }
        bCtx.fillRect(x * SCALE, y * SCALE, SCALE, SCALE);
      }
    }

    // ── Green atmosphere glow ───────────────────────────────────────────────────
    const HALO = D + 44;
    const haloC = new OffscreenCanvas(HALO, HALO);
    const hCtx  = haloC.getContext('2d');
    const hGrad = hCtx.createRadialGradient(
      HALO / 2, HALO / 2, R * SCALE - 5,
      HALO / 2, HALO / 2, R * SCALE + 22
    );
    hGrad.addColorStop(0,   'rgba(40, 200, 25, 0.32)');
    hGrad.addColorStop(0.4, 'rgba(20, 130, 12, 0.13)');
    hGrad.addColorStop(1,   'rgba(8,  55,  4, 0)');
    hCtx.fillStyle = hGrad;
    hCtx.beginPath();
    hCtx.arc(HALO / 2, HALO / 2, R * SCALE + 22, 0, Math.PI * 2);
    hCtx.fill();

    return { body: bodyC, halo: haloC, D, HALO };
  }

  // ─── Theme switching ──────────────────────────────────────────────────────────

  function _applyTheme(idx) {
    const t = THEMES[idx];
    _nebulaA    = _buildNebula(t.nebulaA, 12);
    _nebulaB    = _buildNebula(t.nebulaB, 9);
    _baseColors = t.base;
    _currentIdx = idx;
    _scrollA    = Math.random() * TEX_H;
    _scrollB    = Math.random() * TEX_H;

    if (t.deathStar) {
      _planet       = null;
      _junglePlanet = null;
      _deathStar    = _buildDeathStar();
    } else if (t.junglePlanet) {
      _planet       = null;
      _deathStar    = null;
      _junglePlanet = _buildJunglePlanet();
    } else {
      _planet       = _buildPlanet(t.planet);
      _deathStar    = null;
      _junglePlanet = null;
    }
  }

  function init() {
    _applyTheme(Math.floor(Math.random() * THEMES.length));
  }

  function cycleTheme() {
    let idx;
    do {
      idx = Math.floor(Math.random() * THEMES.length);
    } while (idx === _currentIdx && THEMES.length > 1);
    _applyTheme(idx);
  }

  // Directly apply a specific theme (used when player chose a theme in the menu)
  function setTheme(idx) {
    _applyTheme(idx);
  }

  function getThemeCount() { return THEMES.length; }
  function getTheme(idx)   { return { name: THEMES[idx].name, color: THEMES[idx].color }; }

  // ─── Update & Draw ────────────────────────────────────────────────────────────

  function update(dt) {
    _scrollA = (_scrollA + 9  * dt) % TEX_H;
    _scrollB = (_scrollB + 20 * dt) % TEX_H;
  }

  function _scrollDraw(ctx, tex, scroll) {
    ctx.drawImage(tex, 0, -scroll);
    ctx.drawImage(tex, 0, TEX_H - scroll);
  }

  function draw(ctx) {
    // Base gradient
    const base = ctx.createLinearGradient(0, 0, 0, H);
    base.addColorStop(0, _baseColors[0]);
    base.addColorStop(1, _baseColors[1]);
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, W, H);

    // Far nebula
    _scrollDraw(ctx, _nebulaA, _scrollA);

    // Background object: planet or Death Star
    if (_planet) {
      const px = W - 170;
      const py = 55;
      ctx.save();
      ctx.globalAlpha = 0.45;
      ctx.drawImage(_planet.rim, px - 8, py - 8, _planet.D + 16, _planet.D + 16);
      ctx.globalAlpha = 0.50;
      ctx.drawImage(_planet.body, px, py, _planet.D, _planet.D);
      ctx.restore();
    } else if (_deathStar) {
      // Position: partially off-screen to the right/bottom — conveys massive scale
      const ds = _deathStar;
      const px = W - ds.D * 0.56;
      const py = H - ds.D * 0.72;
      ctx.save();
      ctx.globalAlpha = 0.40;
      ctx.drawImage(ds.halo, px - 20, py - 20, ds.HALO, ds.HALO);
      ctx.globalAlpha = 0.72;
      ctx.drawImage(ds.body, px, py, ds.D, ds.D);
      ctx.restore();
    } else if (_junglePlanet) {
      // Planet centre sits exactly at (W/2, H) — only upper hemisphere visible,
      // creating a looming "planet below us" curved-horizon effect.
      const jp = _junglePlanet;
      const px = Math.round(W / 2 - jp.D / 2);   // 120
      const py = H - Math.round(jp.D / 2);        // 320
      ctx.save();
      ctx.globalAlpha = 0.32;
      ctx.drawImage(jp.halo, px - 22, py - 22, jp.HALO, jp.HALO);
      ctx.globalAlpha = 0.50;
      ctx.drawImage(jp.body, px, py, jp.D, jp.D);
      ctx.restore();
    }

    // Near nebula
    _scrollDraw(ctx, _nebulaB, _scrollB);

    // Jungle planet — atmospheric haze thickening toward the bottom
    if (_junglePlanet) {
      const haze = ctx.createLinearGradient(0, H * 0.40, 0, H);
      haze.addColorStop(0,    'rgba(10, 35, 6, 0)');
      haze.addColorStop(0.35, 'rgba(18, 55, 10, 0.14)');
      haze.addColorStop(0.65, 'rgba(26, 72, 12, 0.34)');
      haze.addColorStop(1,    'rgba(34, 90, 16, 0.56)');
      ctx.fillStyle = haze;
      ctx.fillRect(0, H * 0.40, W, H * 0.60);
    }
  }

  return { init, cycleTheme, setTheme, getThemeCount, getTheme, update, draw };
})();
