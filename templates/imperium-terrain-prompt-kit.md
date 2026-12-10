# Imperium terrain generation — reusable Perchance prompt kit

Extracted from the uploaded `imperium-offline.html` (Grand Conquest). This kit is for new games, not a patch to Imperium. The prompts are newly authored; the JavaScript excerpts are verbatim from the supplied HTML. Some excerpts are class methods or partial method bodies, not independent programs. Paste each prompt together with its reference code and have Perchance integrate the dependencies into the target game. Do not paste the whole file into an existing game unchanged.

Imperium has **two distinct terrain layers**: a finite strategic world and a more exaggerated local battlefield. If you want to build a first-person exploration game or RTS map generator, prioritize the local battlefield path (Phases 1, 3–5); Phase 2 is valuable when a strategic world or continental context is wanted. For a streamed open world, adapt the global fields and regional relief to continuous world coordinates rather than copying the finite map rim or normalizing each chunk independently.

## Reference configuration

These are the actual values in Imperium, before adaptation. Strategic world: `worldBase = 4800`, `seaLevel = -0.06`, `gridRes = 1024`, `detailAmp = 0.045`, `microAmp = 0.02`, `snowline = 0.44`, `rivers = 24`, `heightScale = 300`. Battlefield: `PLAY = 10000`, `RIM = 1250`, `N = 320`, `PEAK_H = 1400`, `PEAK_SIG = 0.17`, `TREELINE_FRAC = 0.30`. The source comment says ~38% for treeline, but the actual constant is 0.30. All distances are game units.

## Phase 01 — Deterministic terrain foundation

### Copyable Perchance prompt

Build a reusable 3D terrain generation subsystem in the current game, using the attached Imperium JavaScript reference as the basis, not a generic random-noise replacement. Start with a free-roam terrain-only test scene and adjustable seed, map size, broad elevation, detail and micro-relief. Use the original coordinate-hash value noise, seeded mulberry32 RNG and normalized fBm. Generate independent elevation and moisture fields in world coordinates. Define a single authoritative height sampler used by the visible mesh, collision, terrain painting, water and object placement. Keep terrain code independent from factions, combat, inventory, economy and UI. Use Float32Array fields, bilinear interpolation and configurable resolution. In a streamed game, sample the same global fields on both sides of chunk boundaries and avoid per-chunk normalization. Provide terrain debug views and prove that a seed reproduces the same height samples. Preserve the existing game outside the terrain subsystem. The original finite-map edge falloff belongs behind an optional finite-world setting; disable or replace it for infinite worlds.

### Source code references

### Original seeded RNG, noise and fBm

Original `imperium-offline.html`, lines 397–460. These functions are self-contained.

```javascript
function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Deterministic 2D value noise in [-1, 1]. No tables to store — pure hash of coords + seed.
function makeNoise2D(seed) {
  const s = seed >>> 0;
  function lattice(ix, iy) {
    let h = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(s, 974711);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296; // [0,1)
  }
  function smooth(t) { return t * t * (3 - 2 * t); }
  return function noise(x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = x - ix, fy = y - iy;
    const a = lattice(ix, iy), b = lattice(ix + 1, iy);
    const c = lattice(ix, iy + 1), d = lattice(ix + 1, iy + 1);
    const ux = smooth(fx), uy = smooth(fy);
    const v = a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
    return v * 2 - 1;
  };
}

// Fractal Brownian motion, ~[−1,1]. octaves=4, lacunarity=2, gain=0.5.
function makeFbm(seed, octaves = 4) {
  const n = makeNoise2D(seed);
  return function fbm(x, y) {
    let amp = 0.5, freq = 1, sum = 0, norm = 0;
    for (let o = 0; o < octaves; o++) {
      sum += amp * n(x * freq, y * freq);
      norm += amp;
      amp *= 0.5; freq *= 2.03;
    }
    return sum / norm;
  };
}

// Stable hash of a 2D point -> [0,1). Used to displace shared Voronoi edges
// IDENTICALLY from both neighboring cells (no gaps/overlaps).
function hash2(x, y, seed) {
  let h = Math.imul(Math.floor(x * 10), 374761393)
        + Math.imul(Math.floor(y * 10), 668265263)
        + Math.imul(seed, 974711);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}
```

### Original finite-world elevation and moisture samplers

Original `imperium-offline.html`, lines 1372–1393. Requires makeFbm and CONFIG.map.worldBase; pass explicit world dimensions.

```javascript
function makeFieldSamplers(seed, W, H) {
  const elevNoise = makeFbm((seed ^ 0x11ab) >>> 0, 4);
  const moistNoise = makeFbm((seed ^ 0x77cd) >>> 0, 3);
  const wW = W || CONFIG.map.worldBase, wH = H || CONFIG.map.worldBase;
  function elev(x, y) {
    const nx = (x / wW) * 2 - 1, ny = (y / wH) * 2 - 1;
    const dist = Math.sqrt(nx * nx + ny * ny) / Math.SQRT2;
    const falloff = Math.pow(Math.max(0, dist - 0.62) / 0.38, 1.4) * 0.8;
    return elevNoise(x * 0.0009, y * 0.0009) * 0.75
         + elevNoise(x * 0.004 + 100, y * 0.004 - 50) * 0.25
         - falloff + 0.10;
  }
  function moist(x, y) { return moistNoise(x * 0.0011 + 40, y * 0.0011 - 17); }
  return { elev, moist };
}

const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const sstep = (a, b, v) => {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
```

### Original grid downsampling

Original `imperium-offline.html`, lines 1536–1552. Uses pixel-center sampling.

```javascript
function downsampleGrid(src, srcRes, dstRes) {
  const out = new Float32Array(dstRes * dstRes);
  for (let j = 0; j < dstRes; j++) {
    const sy = ((j + 0.5) / dstRes) * srcRes - 0.5;
    const j0 = Math.max(0, Math.min(srcRes - 2, Math.floor(sy)));
    const ty = Math.max(0, Math.min(1, sy - j0));
    for (let i = 0; i < dstRes; i++) {
      const sx = ((i + 0.5) / dstRes) * srcRes - 0.5;
      const i0 = Math.max(0, Math.min(srcRes - 2, Math.floor(sx)));
      const tx = Math.max(0, Math.min(1, sx - i0));
      const a = src[j0 * srcRes + i0], b = src[j0 * srcRes + i0 + 1];
      const c = src[(j0 + 1) * srcRes + i0], d = src[(j0 + 1) * srcRes + i0 + 1];
      out[j * dstRes + i] = (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
    }
  }
  return out;
}
```

## Phase 02 — Strategic geography and biome classification (optional)

### Copyable Perchance prompt

Create a finite strategic world with meaningful coastlines, distinct plains, forests, hills and mountainous provinces, inspired directly by Imperium. Use the original weighted low- and medium-frequency elevation field and separate moisture, then apply the original rolling and micro detail layers. For finite territory maps, place narrow Gaussian mountain and hill splats within selected polygons using seeded randomness. Use the original terrain classification as starting values. Separate strategic classification from the finished height field: classify from the base fields first as Imperium does, then decorate that field; do not assume every final pixel still matches its original province label. Paint a texture from the completed height and moisture grids, using height and slope for rock, beach and snow, and render actual geometry sampled from the same decorated grid. Keep the original Classic and Xenon palette systems separate from geometry. Start with Classic; make alien volcano/crystal/marsh features optional. Rivers in the reference are downhill visual strokes in a bitmap, not physical river channels. Preserve that distinction or explicitly implement real water channels as an extra feature. Provide a seed preview and a switch to regenerate. Do not implement faction/economy systems as part of this phase.

### Source code references

### Original terrain classification

Original `imperium-offline.html`, lines 1789–1798. Depends on CONFIG.map.seaLevel.

```javascript
function classifyTerrain(elev, moist) {
  if (elev < -0.28) return "deepWater";
  if (elev < CONFIG.map.seaLevel) return "water";
  if (elev < -0.015) return "coast";
  if (elev > 0.46) return "mountains";
  if (elev > 0.30) return moist > 0.05 ? "forest" : "hills";
  if (moist > 0.22) return "forest";
  if (elev > 0.22 && moist < -0.25) return "hills";
  return "plains";
}
```

### Elevation grid, detail and mountain splats

Original `imperium-offline.html`, lines 1395–1466. Needs map.worldW/worldH and territories with isWater, terrain, bbox and poly; CONFIG.terrain; makeFieldSamplers, makeFbm, mulberry32.

```javascript
// local point-in-polygon (kept here to avoid a render<->terrain import cycle)
function insidePoly(x, y, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

const tick = () => new Promise((r) => requestAnimationFrame(r));

// Elevation + moisture grids. The single source of truth for ALL 3D shape:
// the albedo bitmap, the terrain mesh, border ribbons, trees and settlements
// all sample this. Includes base fields, rolling detail, fine micro relief and
// gaussian mountain splats.
async function computeElevationGrid(map, seed, res, onProgress) {
  const W = map.worldW, H = map.worldH;
  const { elev, moist } = makeFieldSamplers(seed, W, H);
  const detail = makeFbm((seed ^ 0x5eed) >>> 0, 2);
  const micro = makeFbm((seed ^ 0x51c0) >>> 0, 2);
  const elevG = new Float32Array(res * res);
  const moistG = new Float32Array(res * res);

  for (let j = 0; j < res; j++) {
    const wy = ((j + 0.5) / res) * H;
    for (let i = 0; i < res; i++) {
      const wx = ((i + 0.5) / res) * W;
      const k = j * res + i;
      elevG[k] = elev(wx, wy)
        + detail(wx * 0.006, wy * 0.006) * CONFIG.terrain.detailAmp
        + micro(wx * 0.022, wy * 0.022) * CONFIG.terrain.microAmp;
      moistG[k] = moist(wx, wy);
    }
    if ((j & 63) === 63) { onProgress && onProgress(j / res); await tick(); }
  }

  // ---- mountain / hill splats: real relief bumps where ranges live ----
  // (world-space circular bumps; pixel windows account for x/y anisotropy)
  {
    const sr = mulberry32((seed ^ 0x6f5d) >>> 0);
    const toPxX = res / W, toPxY = res / H;
    for (const t of map.territories) {
      if (t.isWater) continue;
      let nB = 0, hMin = 0, hMax = 0, rMin = 0, rMax = 0, sharp = 2.2;
      // Tall narrow cones: snow concentrates on peaks, not whole provinces.
      if (t.terrain === "mountains") { nB = 4; hMin = 0.13; hMax = 0.26; rMin = 22; rMax = 52; sharp = 3.4; }
      else if (t.terrain === "hills") { nB = 2; hMin = 0.04; hMax = 0.10; rMin = 25; rMax = 48; sharp = 2.6; }
      else continue;
      for (let b = 0; b < nB; b++) {
        const px = t.bbox.x0 + sr() * (t.bbox.x1 - t.bbox.x0);
        const py = t.bbox.y0 + sr() * (t.bbox.y1 - t.bbox.y0);
        if (!insidePoly(px, py, t.poly)) continue;
        const rad = rMin + sr() * (rMax - rMin);
        const h = hMin + sr() * (hMax - hMin);
        const ci = Math.round((px / W) * res), cj = Math.round((py / H) * res);
        const rpX = Math.ceil(rad * toPxX), rpY = Math.ceil(rad * toPxY);
        for (let j = cj - rpY; j <= cj + rpY; j++) {
          if (j < 0 || j >= res) continue;
          for (let i = ci - rpX; i <= ci + rpX; i++) {
            if (i < 0 || i >= res) continue;
            const dxw = (i - ci) / toPxX, dyw = (j - cj) / toPxY;
            const d2 = (dxw * dxw + dyw * dyw) / (rad * rad);
            if (d2 > 1) continue;
            elevG[j * res + i] += h * Math.exp(-d2 * sharp);
          }
        }
      }
    }
  }
  return { elev: elevG, moist: moistG };
}
```

### Strategic bitmap and river passes

Original `imperium-offline.html`, lines 1468–1531. Requires theme.pixel, theme.river, decorateThemeFeatures, drawPaths, traceRivers, clamp, hash2, tick and browser Canvas.

```javascript
async function buildTerrainBitmap(map, seed, theme, onProgress) {
  const res = CONFIG.terrain.gridRes;
  const W = map.worldW, H = map.worldH;
  const sea = CONFIG.map.seaLevel;
  const snowline = theme.snowline ?? CONFIG.terrain.snowline;

  const { elev: elevG, moist: moistG } = await computeElevationGrid(
    map, seed, res, (p) => onProgress && onProgress(p * 0.55));

  // Theme grid features (e.g. Xenon volcano cones/craters carved into the
  // same grid the 3D mesh samples). Classic returns empty extras, untouched.
  const extras = decorateThemeFeatures(map, seed, theme, elevG, moistG, res, W, H);
  onProgress && onProgress(0.6); await tick();
  {
    let above = 0, land = 0, mx = -9, s = 0;
    for (let k = 0; k < elevG.length; k++) {
      const e = elevG[k];
      if (e > sea) { land++; s += e; if (e > mx) mx = e; if (e > snowline) above++; }
    }
    extras._diag = { landFrac: +(land / elevG.length).toFixed(3), meanElev: +(s / Math.max(1, land)).toFixed(3), maxElev: +mx.toFixed(3), snowFrac: +(above / Math.max(1, land)).toFixed(3), snowline };
  }

  // ---- color pass: theme pixel ramp (albedo; real 3D lights shade it) ----
  const lavaMask = extras.lavaMask;
  const barrenMask = extras.barrenMask;
  const crystalMask = extras.crystalMask;
  const mistMask = extras.mistMask;
  const img = new ImageData(res, res);
  const dd = img.data;
  const paint = theme.pixel;
  for (let j = 0; j < res; j++) {
    for (let i = 0; i < res; i++) {
      const k = j * res + i;
      const e = elevG[k];
      const mst = moistG[k];
      const il = i > 0 ? elevG[k - 1] : e, ir = i < res - 1 ? elevG[k + 1] : e;
      const iu = j > 0 ? elevG[k - res] : e, id = j < res - 1 ? elevG[k + res] : e;
      const gx = (ir - il) * 0.5, gy = (id - iu) * 0.5;
      const steep = Math.sqrt(gx * gx + gy * gy);
      const o = k * 4;

      const [r, g, b] = paint(e, mst, steep, lavaMask ? lavaMask[k] : 0, seed, i, j, snowline, sea, barrenMask ? barrenMask[k] : 0, crystalMask ? crystalMask[k] : 0, mistMask ? mistMask[k] : 0);

      // ---- grain (kept out of the theme ramp so art code stays clean) ----
      const gr = 0.93 + hash2(i * 1.7 + 3, j * 1.3 + 9, seed ^ 0x2bc1) * 0.14;
      dd[o] = clamp(r * gr, 0, 255);
      dd[o + 1] = clamp(g * gr, 0, 255);
      dd[o + 2] = clamp(b * gr, 0, 255);
      dd[o + 3] = 255;
    }
    if ((j & 127) === 127) { onProgress && onProgress(0.6 + (j / res) * 0.25); await tick(); }
  }

  // ---- rivers: steepest-descent traces, drawn in theme colors ----
  const cv = document.createElement("canvas");
  cv.width = res; cv.height = res;
  const c2 = cv.getContext("2d");
  c2.putImageData(img, 0, 0);
  traceRivers(c2, elevG, res, W, sea, seed, theme.river);
  drawPaths(c2, res, extras.flows, [[4.2, "#3a0d02", 0.9], [2.0, "#ff7a1a", 0.95], [0.9, "#ffd23f", 0.95]]);
  onProgress && onProgress(1);
  if (typeof console !== "undefined" && extras._diag) console.log("[imperium] terrain diag:", extras._diag);
  return { bmp: cv, extras, elev: elevG, res };
}
```

### Original downhill river drawing

Original `imperium-offline.html`, lines 1573–1620. Requires CONFIG.terrain.rivers and seeded RNG; visual only.

```javascript
function traceRivers(c2, elevG, res, W, sea, seed, colors) {
  const sr = mulberry32((seed ^ 0x7e57) >>> 0);
  const target = CONFIG.terrain.rivers;
  const toPx = (x) => (x / W) * res;
  let drawn = 0, attempts = 0;
  c2.lineCap = "round"; c2.lineJoin = "round";
  while (drawn < target && attempts++ < 400) {
    let i = 2 + Math.floor(sr() * (res - 4));
    let j = 2 + Math.floor(sr() * (res - 4));
    if (elevG[j * res + i] < 0.20) continue; // start high
    const path = [[i, j]];
    let steps = 0;
    for (; steps < 500; steps++) {
      let bi = i, bj = j, be = elevG[j * res + i];
      for (let dj = -1; dj <= 1; dj++) {
        for (let di = -1; di <= 1; di++) {
          if (!di && !dj) continue;
          const ni = i + di, nj = j + dj;
          if (ni < 1 || nj < 1 || ni >= res - 1 || nj >= res - 1) continue;
          const ne = elevG[nj * res + ni];
          if (ne < be - 1e-5) { be = ne; bi = ni; bj = nj; }
        }
      }
      if (bi === i && bj === j) break; // sink
      i = bi; j = bj;
      path.push([i, j]);
      if (elevG[j * res + i] < sea) break; // reached water
    }
    const reachedWater = elevG[j * res + i] < sea;
    if (!reachedWater || path.length < 40) continue;
    // draw: dark bank + bright core (theme colors)
    for (const [w, col, alpha] of [[3.2, colors.bank, 0.85], [1.4, colors.core, 0.95]]) {
      c2.strokeStyle = col; c2.globalAlpha = alpha; c2.lineWidth = w;
      c2.beginPath();
      path.forEach(([pi, pj], idx) => {
        // thin rivers taper: skip every other point near the source
        if (idx < 12 && (idx & 1)) return;
        const x = (pi + 0.5) * (c2.canvas.width / res);
        const y = (pj + 0.5) * (c2.canvas.height / res);
        if (idx === 0) c2.moveTo(x, y); else c2.lineTo(x, y);
      });
      c2.stroke();
    }
    drawn++;
  }
  c2.globalAlpha = 1;
  void toPx;
}
```

## Phase 03 — Close-up battlefield relief and signature mountains

### Copyable Perchance prompt

Recreate the characteristic close-up Imperium battlefield landforms as a reusable local terrain generator. Expose presets for plains, coast, forest, hills and mountains using the original ROLL_AMP, SWELL_AMP, RELIEF_GAIN and RELIEF_TARGET profiles. Sample a region of the strategic elevation field if available; otherwise use a seeded global height field with a configurable regional type. Generate a 320×320 height field at reference quality, and apply broad swell, rolling relief and fine micro noise as in the source. Normalize each finite region around its sea level to preserve land/water classification during relief scaling; use the source's bounded normalization as a starting point, not an exact guarantee. Generate the signature massif in mountain regions: find the highest point, pull the peak toward the center, add the broad Gaussian cone with ridged fBm ribs and sharper teeth, and taper before the finite map boundary. Use the original peak height and sigma as relative starting values, and scale all dimensions together to the target game's units. Keep the mountain recognizably massive with a forested foothill zone, exposed crags and snow caps rather than merely raising the amplitude of every hill. For finite maps only, implement the smooth underwater surround and low-spot pond depressions. Do not copy the rim into every streamed chunk. Ponds in the original are depressions intended to meet the shared water plane; isolated or elevated lakes need their own hydrology. Add map preview, seed controls, terrain preset selection, height and slope debug views, and profile the generation. No combat or gameplay changes.

### Source code references

### Battlefield profiles and constants

Original `imperium-offline.html`, lines 3499–3531. Includes bInsidePoly, btick, tree and rock density baselines. Units are original game units, not assumed metres.

```javascript
function bInsidePoly(x, y, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

const btick = () => new Promise((r) => requestAnimationFrame(r));

const TREE_BASE = { forest: 200, plains: 45, hills: 26, mountains: 8, coast: 14 };
const ROCK_BASE = { forest: 4, plains: 3, hills: 14, mountains: 30, coast: 4 };
const ROLL_AMP = { forest: 0.02, plains: 0.018, hills: 0.04, mountains: 0.07, coast: 0.018 };
const SWELL_AMP = { forest: 0.03, plains: 0.025, hills: 0.04, mountains: 0.05, coast: 0.025 };
const RELIEF_GAIN = { forest: 1.0, plains: 1.0, hills: 1.25, mountains: 1.5, coast: 1.0 };
// Guaranteed land-relief span (world units on the S=10000 field) so the map
// always echoes the province's broad shape: mountains tower, plains roll.
const RELIEF_TARGET = { forest: 300, plains: 220, hills: 450, mountains: 700, coast: 220 };
const SNOW_FRAC = { forest: 0.92, plains: 1.15, hills: 0.72, mountains: 0.5, coast: 1.15 };
// Playable square (world units at 1x scale) + smooth surround rim.
// Total ground span S = play + RIM * 2 (12500 at 1x).
const PLAY = 10000;
const RIM = 1250;
// Map-size scale from territory area: sqrt of relative area, capped.
const SIZE_LO = 0.75, SIZE_HI = 1.35;
// Signature mountain massif (mountain provinces only). Peak height (world
// units at 1x) + cone sigma as a fraction of the playable square. The
// treeline sits at ~38% of the relief span, so the massif shows forested
// foothills, bare rock mid-slopes and a snow cap.
const PEAK_H = 1400, PEAK_SIG = 0.17, TREELINE_FRAC = 0.30;
// Snow-dust color for high-altitude foliage and rocks.
const SNOW_DUST = [0.87, 0.91, 0.95];
```

### World-to-local sampler contract

Original `imperium-offline.html`, lines 5460–5478. This original adapter reads renderer state; replace with your own sampler if no strategic map exists.

```javascript
function worldSampler() {
  // battle input: the live world's own fields, so the fight scene echoes
  // the campaign geography instead of inventing its own
  const ex = renderer.extras || {};
  return {
    heightAt: (x, z) => renderer.heightAt(x, z),
    maskAt: (name, x, z) => {
      const m = name === "lava" ? ex.lavaMask : name === "crystal" ? ex.crystalMask : name === "mist" ? ex.mistMask : ex.barrenMask;
      if (!m) return 0;
      const res = ex.maskRes || 1024;
      const i = Math.max(0, Math.min(res - 1, Math.floor((x / renderer.map.worldW) * res)));
      const j = Math.max(0, Math.min(res - 1, Math.floor((z / renderer.map.worldH) * res)));
      return m[j * res + i] || 0;
    },
    albedo: renderer.terrainBmp,
    mapW: renderer.map.worldW, mapH: renderer.map.worldH,
    seaLevel: CONFIG.map.seaLevel, heightScale: CONFIG.webgl.heightScale,
  };
}
```

### BattleMap.load height-field construction, relief normalization, rim, massif and ponds

Original `imperium-offline.html`, lines 3574–3775. Partial class method; ends before scene construction. Requires ctx.territory/world/seed/areaAvg, source constants, makeFbm, mulberry32, bInsidePoly, this._bilin and btick.

```javascript
  async load(ctx, onProgress) {
    // ctx: { territory, world:{heightAt,maskAt,albedo,mapW,mapH,seaLevel,heightScale}, theme, seed, name }
    const say = (p, m) => { try { onProgress && onProgress(p, m); } catch {} };
    const t = ctx.territory;
    const W = ctx.world;
    // Playable size follows the province's own area: sqrt of its area
    // relative to the map's mean land-territory area, capped 0.75x–1.35x.
    // The world window always maps onto the centre playable square, so the
    // interior mapping/noise/relief is identical at any size.
    const avgA = (ctx.areaAvg && ctx.areaAvg > 0) ? ctx.areaAvg : (t.area || 90000);
    const playF = Math.max(SIZE_LO, Math.min(SIZE_HI, Math.sqrt(Math.max(0.05, (t.area || avgA) / avgA))));
    const play = PLAY * playF;
    const S = play + RIM * 2;
    this._S = S;
    this._PLAY = play;
    this._playF = playF;
    this.territoryName = ctx.name || t.name;
    say(0.02, "SURVEYING " + (this.territoryName || "PROVINCE").toUpperCase() + "…");
    await btick();

    // ---- sample window: territory bbox + margin, so neighbours continue ----
    const bb = t.bbox;
    const mw = (bb.x1 - bb.x0) * 0.18 + 40, mz = (bb.y1 - bb.y0) * 0.18 + 40;
    const x0 = Math.max(0, bb.x0 - mw), x1 = Math.min(W.mapW, bb.x1 + mw);
    const z0 = Math.max(0, bb.y0 - mz), z1 = Math.min(W.mapH, bb.y1 + mz);
    const N = 320;
    this._n = N;
    const H = new Float32Array(N * N);
    const sea = W.seaLevel, HS = W.heightScale;
    const gain = RELIEF_GAIN[t.terrain] || 1.0;
    const roll = ROLL_AMP[t.terrain] ?? 0.02;
    const swellAmp = SWELL_AMP[t.terrain] ?? 0.03;
    const sr = mulberry32(ctx.seed >>> 0);
    const fbm = makeFbm((ctx.seed ^ 0xb471e) >>> 0, 3);
    const swell = makeFbm((ctx.seed ^ 0x90e11) >>> 0, 3);
    const micro = makeFbm((ctx.seed ^ 0xf100) >>> 0, 2);
    let mn = Infinity, mx = -Infinity, lavaMax = 0, crysMax = 0, mistMax = 0;
    // Battle-space coords span the whole S; the world window maps onto the
    // centre playable square only. Rim cells are placeholders here and get
    // their smooth surround heights after normalization below.
    const P2 = play / 2;
    for (let j = 0; j < N; j++) {
      const bz = ((j + 0.5) / N - 0.5) * S;
      for (let i = 0; i < N; i++) {
        const bx = ((i + 0.5) / N - 0.5) * S;
        const k = j * N + i;
        if (Math.abs(bx) > P2 || Math.abs(bz) > P2) { H[k] = sea; continue; }
        const wx = x0 + ((bx + P2) / play) * (x1 - x0);
        const wz = z0 + ((bz + P2) / play) * (z1 - z0);
        let e = W.heightAt(wx, wz);
        e = sea + (e - sea) * gain;
        e += swell(bx * 0.0011, bz * 0.0011) * swellAmp
           + fbm(bx * 0.004, bz * 0.004) * roll
           + micro(bx * 0.02, bz * 0.02) * 0.008;
        H[k] = e;
        if (e < mn) mn = e;
        if (e > mx) mx = e;
        const lv = W.maskAt("lava", wx, wz);
        if (lv > lavaMax) lavaMax = lv;
        const cm = W.maskAt("crystal", wx, wz);
        if (cm > crysMax) crysMax = cm;
        const mm = W.maskAt("mist", wx, wz);
        if (mm > mistMax) mistMax = mm;
      }
      if ((j & 15) === 15) { say(0.02 + (j / N) * 0.45, "RAISING RIDGES…"); await btick(); }
    }
    // ---- relief normalization: guarantee the province's broad shape reads.
    // World relief is nearly flat in battle units, so scale land relief to
    // a per-terrain target span. Lakes stay lakes (sea is the fixed pivot);
    // plains roll, mountains tower. Rim placeholders sit at sea: untouched.
    let maxY = -Infinity;
    {
      const landSpan = Math.max(1e-6, mx - Math.max(mn, sea));
      // keep slope character identical at any map size: target relief scales
      // with the playable square.
      const k = Math.max(1.2, Math.min(10, ((RELIEF_TARGET[t.terrain] ?? 260) * playF) / (HS * landSpan)));
      for (let n = 0; n < N * N; n++) {
        H[n] = sea + (H[n] - sea) * k;
      }
      for (let j = 0; j < N; j++) {
        const bz = ((j + 0.5) / N - 0.5) * S;
        if (Math.abs(bz) > P2) continue;
        for (let i = 0; i < N; i++) {
          const bx = ((i + 0.5) / N - 0.5) * S;
          if (Math.abs(bx) > P2) continue;
          const y = H[j * N + i] * HS;
          if (y > maxY) maxY = y;
        }
      }
      mn = sea + (mn - sea) * k; mx = sea + (mx - sea) * k;
    }
    // ---- smooth surround: the rim continues the border heights outward
    // with NO noise hills — nearest-edge heights eased down to 500u below
    // sea level on a smoothstep curve (zero slope at the border, so ground
    // and paint agree exactly and the water hides the dip).
    {
      const dropE = sea - 500 / HS;
      const idx = (b) => Math.max(0, Math.min(N - 1, Math.round(((b + S / 2) / S) * N - 0.5)));
      const i0 = idx(-P2), i1 = idx(P2);
      for (let j = 0; j < N; j++) {
        const bz = ((j + 0.5) / N - 0.5) * S;
        const cj = Math.max(i0, Math.min(i1, j));
        for (let i = 0; i < N; i++) {
          const bx = ((i + 0.5) / N - 0.5) * S;
          const rimD = Math.max(Math.abs(bx), Math.abs(bz)) - P2;
          if (rimD <= 0) continue;
          const tt = Math.min(1, rimD / RIM);
          const hd = tt * tt * (3 - 2 * tt);
          const ci = Math.max(i0, Math.min(i1, i));
          const eExt = H[cj * N + ci];
          H[j * N + i] = eExt * (1 - hd) + dropE * hd;
        }
      }
    }
    // ---- signature massif: a mountain province is part of a big mountain,
    // so grow one real peak on the window's own high point (pulled toward
    // the centre so it always sits inside the playable square) — a broad
    // gaussian cone with rugged fbm shoulders, faded to zero before the
    // border so the rim easing still reads untouched edge heights.
    if (t.terrain === "mountains") {
      let hi = -Infinity, hx = 0, hz = 0;
      for (let j = 0; j < N; j++) {
        const bz = ((j + 0.5) / N - 0.5) * S;
        if (Math.abs(bz) > P2) continue;
        for (let i = 0; i < N; i++) {
          const bx = ((i + 0.5) / N - 0.5) * S;
          if (Math.abs(bx) > P2) continue;
          const e = H[j * N + i];
          if (e > hi) { hi = e; hx = bx; hz = bz; }
        }
      }
      {
        const rr = Math.hypot(hx, hz), rc = P2 * 0.4;
        if (rr > rc) { hx *= rc / rr; hz *= rc / rr; }
      }
      const sig = play * PEAK_SIG, amp = (PEAK_H * playF) / HS;
      const rfbm = makeFbm((ctx.seed ^ 0x21d9) >>> 0, 3);
      const fr2 = mulberry32((ctx.seed ^ 0x9ea4) >>> 0);
      const pcx = hx + (fr2() - 0.5) * play * 0.1;
      const pcz = hz + (fr2() - 0.5) * play * 0.1;
      for (let j = 0; j < N; j++) {
        const bz = ((j + 0.5) / N - 0.5) * S;
        if (Math.abs(bz) > P2) continue;
        for (let i = 0; i < N; i++) {
          const bx = ((i + 0.5) / N - 0.5) * S;
          if (Math.abs(bx) > P2) continue;
          const dx = (bx - pcx) / sig, dz = (bz - pcz) / sig;
          const d2 = dx * dx + dz * dz;
          if (d2 > 9) continue;
          const edge = Math.max(Math.abs(bx), Math.abs(bz)) / P2;
          const ft = Math.max(0, Math.min(1, (edge - 0.72) / 0.28));
          const fade = 1 - ft * ft * (3 - 2 * ft);
          const cone = Math.exp(-d2 * 0.5);
          // broad ribs + sharp teeth: ridged fbm so the cone reads as
          // crags, not a dome (steep teeth punch through the snow paint)
          const rib = 0.65 + 0.35 * (1 - Math.abs(rfbm(bx * 0.004 + 3.1, bz * 0.004 - 11.7)));
          const t2 = 1 - Math.abs(rfbm(bx * 0.009 + 47.3, bz * 0.009 + 13.9));
          H[j * N + i] += amp * cone * rib * fade + amp * 0.24 * cone * t2 * t2 * fade;
        }
      }
      maxY = -Infinity;
      for (let j = 0; j < N; j++) {
        const bz = ((j + 0.5) / N - 0.5) * S;
        if (Math.abs(bz) > P2) continue;
        for (let i = 0; i < N; i++) {
          const bx = ((i + 0.5) / N - 0.5) * S;
          if (Math.abs(bx) > P2) continue;
          const y = H[j * N + i] * HS;
          if (y > maxY) maxY = y;
        }
      }
    }
    // ---- sprinkle ponds: little obstacles even where the map shows none ----
    {
      const want = t.terrain === "mountains" ? 2 : (2 + (sr() < 0.5 ? 1 : 2));
      for (let p = 0; p < want + 1; p++) {
        const px = (sr() - 0.5) * play * 0.8, pz = (sr() - 0.5) * play * 0.8;
        const wx = x0 + ((px + P2) / play) * (x1 - x0);
        const wz = z0 + ((pz + P2) / play) * (z1 - z0);
        if (!bInsidePoly(wx, wz, t.poly)) continue;
        const e0 = this._bilin(H, N, px, pz, S);
        if (e0 < sea + 0.005 || e0 > sea + 0.16) continue; // only dent plausible low spots
        const pr = 170 + sr() * 230, dep = 0.10 + sr() * 0.08;
        const gr = Math.ceil((pr / S) * N) + 1;
        const cfi = ((px + S / 2) / S) * N - 0.5, cfj = ((pz + S / 2) / S) * N - 0.5;
        for (let j = Math.max(0, Math.floor(cfj - gr)); j <= Math.min(N - 1, Math.ceil(cfj + gr)); j++) {
          for (let i = Math.max(0, Math.floor(cfi - gr)); i <= Math.min(N - 1, Math.ceil(cfi + gr)); i++) {
            const dx = (i - cfi) / N * S, dz = (j - cfj) / N * S;
            const d2 = (dx * dx + dz * dz) / (pr * pr);
            if (d2 > 1) continue;
            const k = j * N + i;
            H[k] -= dep * Math.exp(-d2 * 2.2);
            if (H[k] < mn) mn = H[k];
          }
        }
      }
    }
    this._heights = H;
    this._sea = sea;
    this._HS = HS;
    say(0.52, "PAINTING GROUND…");
    await btick();
```

### Battlefield bilinear interpolation

Original `imperium-offline.html`, lines 4159–4169. Original BattleMap method.

```javascript
  _bilin(H, N, bx, bz, S) {
    const fx = ((bx + S / 2) / S) * N - 0.5;
    const fz = ((bz + S / 2) / S) * N - 0.5;
    const ix = Math.max(0, Math.min(N - 2, Math.floor(fx)));
    const iz = Math.max(0, Math.min(N - 2, Math.floor(fz)));
    const tx = Math.max(0, Math.min(1, fx - ix));
    const tz = Math.max(0, Math.min(1, fz - iz));
    const a = H[iz * N + ix], b = H[iz * N + ix + 1];
    const c = H[(iz + 1) * N + ix], d = H[(iz + 1) * N + ix + 1];
    return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
  }
```

## Phase 04 — Terrain painting, snow, shorelines and water

### Copyable Perchance prompt

Reproduce the Imperium appearance using terrain-dependent material blending rather than flat biome colors. Use the original Classic color ramp, with moisture-driven greens, dry soil, granite on steep slopes, beaches near sea level and snow based on altitude with reduced snow on steep cliffs. Include the close-up dirt blotches and grain. Make the treeline and snowline depend on the regional relief range as in the source; keep them separate from each other. For finite maps generate a baked albedo from the completed height field, using coarse moisture and blotch grids sampled by bilinear interpolation; calculate slope using central differences in world units. Add a real water plane only where water geometry is appropriate, with subtle vertex swell and distance-faded normal ripples. Use actual lights and normals, not a flat prelit image. Keep the source's Xenon material branch available as an optional independent visual theme. For first-person games, adapt the reference albedo with tiled world-space material detail to avoid blurry close-up textures. The source's 2048 texture and 256 mask grids are quality presets, not mandatory on mobile. Test steep cliffs, lowland forests, snow caps, shorelines, visual/physical water agreement and deterministic textures.

### Source code references

### Classic and Xenon strategic pixel ramps, helpers and theme definitions

Original `imperium-offline.html`, lines 907–1109. Includes both original color themes. hash2 is defined in Phase 1.

```javascript
const __th_clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const __th_lerp = (a, b, t) => a + (b - a) * t;
const __th_sstep = (a, b, v) => {
  const t = __th_clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

function __th_insidePoly(x, y, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

// ---------------- classic Imperium pixel ramp (unchanged look) ----------------
function classicPixel(e, mst, steep, lava, seed, i, j, snowline, sea) {
  if (e < sea) {
    const depth = sea - e;
    const dk = __th_sstep(0.0, 0.10, depth);
    const deep = __th_sstep(0.10, 0.45, depth);
    let r = __th_lerp(__th_lerp(74, 36, dk), 15, deep);
    let g = __th_lerp(__th_lerp(134, 90, dk), 36, deep);
    let b = __th_lerp(__th_lerp(168, 128, dk), 56, deep);
    const foam = 1 - __th_sstep(0.004, 0.016, depth);
    r = __th_lerp(r, 214, foam * 0.55); g = __th_lerp(g, 227, foam * 0.55); b = __th_lerp(b, 236, foam * 0.55);
    return [r, g, b];
  }
  const lush = __th_sstep(-0.35, 0.45, mst);
  let r = __th_lerp(158, 80, lush), g = __th_lerp(139, 122, lush), b = __th_lerp(90, 66, lush);
  const dry = __th_sstep(0.05, -0.45, mst) * __th_sstep(0.12, 0.30, e);
  r = __th_lerp(r, 150, dry * 0.5); g = __th_lerp(g, 128, dry * 0.5); b = __th_lerp(b, 84, dry * 0.5);
  const forest = __th_sstep(0.18, 0.5, mst) * (1 - __th_sstep(0.28, 0.42, e));
  r = __th_lerp(r, 52, forest * 0.55); g = __th_lerp(g, 96, forest * 0.55); b = __th_lerp(b, 52, forest * 0.55);
  const rock = Math.max(__th_sstep(0.30, 0.45, e), __th_sstep(0.028, 0.075, steep) * 0.8);
  r = __th_lerp(r, 112, rock); g = __th_lerp(g, 106, rock); b = __th_lerp(b, 100, rock);
  const beach = 1 - __th_sstep(sea + 0.004, sea + 0.030, e);
  r = __th_lerp(r, 203, beach * 0.85); g = __th_lerp(g, 183, beach * 0.85); b = __th_lerp(b, 138, beach * 0.85);
  const edge = (hash2(i, j, seed) - 0.5) * 0.025;
  let snow = __th_sstep(snowline - 0.015, snowline + 0.05, e + edge);
  snow *= 1 - __th_sstep(0.05, 0.11, steep) * 0.8;
  r = __th_lerp(r, 226, snow); g = __th_lerp(g, 231, snow); b = __th_lerp(b, 238, snow);
  return [r, g, b];
}

// ---------------- Xenon sci-fi pixel ramp ----------------
function xenonPixel(e, mst, steep, lava, seed, i, j, snowline, sea, barren = 0, crystal = 0, marsh = 0) {
  if (e < sea) {
    const depth = sea - e;
    const dk = __th_sstep(0.0, 0.10, depth);
    const deep = __th_sstep(0.10, 0.45, depth);
    let r = __th_lerp(__th_lerp(64, 26, dk), 10, deep);
    let g = __th_lerp(__th_lerp(190, 127, dk), 42, deep);
    let b = __th_lerp(__th_lerp(190, 158, dk), 74, deep);
    const foam = 1 - __th_sstep(0.004, 0.016, depth);
    r = __th_lerp(r, 200, foam * 0.5); g = __th_lerp(g, 245, foam * 0.5); b = __th_lerp(b, 250, foam * 0.5);
    // toxic runoff: shallows inside the marsh basin go murky yellow-green
    if (marsh > 0.01) {
      const mw = Math.min(1, marsh) * (1 - __th_sstep(0.02, 0.12, depth));
      r = __th_lerp(r, 96, mw * 0.55); g = __th_lerp(g, 150, mw * 0.55); b = __th_lerp(b, 92, mw * 0.55);
    }
    return [r, g, b];
  }
  const lush = __th_sstep(-0.35, 0.45, mst);
  // blue-shaded lowlands: lavender-gray dust <-> teal xenon moss
  let r = __th_lerp(122, 52, lush), g = __th_lerp(104, 148, lush), b = __th_lerp(150, 140, lush);
  // arid highlands drift toward dusty mauve
  const dry = __th_sstep(0.05, -0.45, mst) * __th_sstep(0.12, 0.30, e);
  r = __th_lerp(r, 143, dry * 0.55); g = __th_lerp(g, 122, dry * 0.55); b = __th_lerp(b, 140, dry * 0.55);
  // abyssal teal forests (suppressed on barrens + crystal fields + marsh)
  const forestSupp = (1 - Math.min(1, barren) * 0.96) * (1 - Math.min(1, crystal) * 0.88) * (1 - Math.min(1, marsh) * 0.88);
  const forest = __th_sstep(0.18, 0.5, mst) * (1 - __th_sstep(0.28, 0.42, e)) * forestSupp;
  r = __th_lerp(r, 20, forest * 0.6); g = __th_lerp(g, 110, forest * 0.6); b = __th_lerp(b, 104, forest * 0.6);
  // volcanic basalt + blue-gray rock
  const basalt = __th_sstep(0.34, 0.48, e);
  r = __th_lerp(r, 42, basalt); g = __th_lerp(g, 42, basalt); b = __th_lerp(b, 51, basalt);
  const rock = Math.max(__th_sstep(0.28, 0.42, e) * 0.7, __th_sstep(0.028, 0.075, steep) * 0.8);
  r = __th_lerp(r, 90, rock); g = __th_lerp(g, 104, rock); b = __th_lerp(b, 134, rock);
  // pale silver beaches (barrens/crystals/marsh punch through near shore too)
  const beachSupp = (1 - Math.min(1, barren) * 0.75) * (1 - Math.min(1, crystal) * 0.6) * (1 - Math.min(1, marsh) * 0.55);
  const beach = (1 - __th_sstep(sea + 0.004, sea + 0.030, e)) * beachSupp;
  r = __th_lerp(r, 185, beach * 0.85); g = __th_lerp(g, 180, beach * 0.85); b = __th_lerp(b, 200, beach * 0.85);
  // ---- volcanic barrens: scorched cinder + rust ash, near-black vent ----
  if (barren > 0.01) {
    const bw = Math.min(1, barren);
    const cn = hash2(i * 1.7 + 3, j * 1.3 + 9, seed ^ 0x2bc1);
    let br = __th_lerp(52, 118, cn);
    let bg = __th_lerp(38, 74, cn * 0.9);
    let bb = __th_lerp(46, 60, cn * 0.6);
    // rare ash dusting (kept mid-gray so it never reads as snow)
    if (cn > 0.88) { br = __th_lerp(br, 128, 0.35); bg = __th_lerp(bg, 116, 0.35); bb = __th_lerp(bb, 114, 0.35); }
    if (cn < 0.16) { br *= 0.62; bg *= 0.62; bb *= 0.66; }
    // near-vent blackening
    const vent = __th_sstep(0.55, 0.95, bw);
    br = __th_lerp(br, 26, vent * 0.82); bg = __th_lerp(bg, 20, vent * 0.82); bb = __th_lerp(bb, 28, vent * 0.82);
    const k = bw * 0.94;
    r = __th_lerp(r, br, k); g = __th_lerp(g, bg, k); b = __th_lerp(b, bb, k);
    // ember flecks scattered through mid barrens
    const ef = hash2(i * 2.6 + 13, j * 2.6 + 5, seed ^ 0xe71b);
    if (ef > 0.962 && bw > 0.32) {
      const ek = ((ef - 0.962) / 0.038) * 0.7 * bw;
      r = __th_lerp(r, 255, ek); g = __th_lerp(g, 122, ek); b = __th_lerp(b, 28, ek);
    }
  }
  // ---- crystal fields: saturated cyan crystal sand, violet rim, sparkle ----
  if (crystal > 0.01) {
    const cw = Math.min(1, crystal);
    // deeper cyan base so it survives bright sun + tonemapping (pale washes to white)
    let cr = 58, cg = 188, cb = 212;
    const speck = hash2(i * 2.9 + 31, j * 2.9 + 17, seed ^ 0xc7a1);
    // white glints vs amethyst flecks so it never reads as beach/snow
    if (speck > 0.78) { cr = __th_lerp(cr, 235, 0.6); cg = __th_lerp(cg, 255, 0.6); cb = __th_lerp(cb, 255, 0.6); }
    else if (speck < 0.20) { cr = __th_lerp(cr, 150, 0.6); cg = __th_lerp(cg, 110, 0.6); cb = __th_lerp(cb, 255, 0.6); }
    // brighter aqua core where clusters stand
    const core = __th_sstep(0.5, 0.92, cw);
    cr = __th_lerp(cr, 150, core * 0.55); cg = __th_lerp(cg, 240, core * 0.55); cb = __th_lerp(cb, 250, core * 0.55);
    const k = cw * 0.95;
    r = __th_lerp(r, cr, k); g = __th_lerp(g, cg, k); b = __th_lerp(b, cb, k);
    // violet halo ring at the field edge — the "this is different" cue
    const rim = __th_sstep(0.04, 0.22, cw) * (1 - __th_sstep(0.42, 0.72, cw));
    r = __th_lerp(r, 122, rim * 0.62); g = __th_lerp(g, 96, rim * 0.62); b = __th_lerp(b, 255, rim * 0.62);
  }
  // ---- toxic marsh: murky sludge bog, NOT grass ----
  // Deliberately de-saturated brown-grey with sickly yellow pools, so it can
  // never read as healthy teal moss: dark peat base, grey dead ash bands,
  // frequent chartreuse contamination slicks with hot lime cores.
  if (marsh > 0.01) {
    const mw = Math.min(1, marsh);
    const mn = hash2(i * 1.3 + 17, j * 1.3 + 41, seed ^ 0x9a17);
    const blotch = hash2(i * 0.45 + 91, j * 0.45 + 13, seed ^ 0x51e2);
    // dark peat-sludge base (brown-grey, starved of teal)
    let mr = __th_lerp(64, 102, mn);
    let mg = __th_lerp(68, 100, mn * 0.9);
    let mb = __th_lerp(50, 64, mn * 0.7);
    // large dead blotches: grey ash where nothing lives
    if (blotch > 0.62) { const bk = Math.min(1, (blotch - 0.62) * 3.2); mr = __th_lerp(mr, 118, bk * 0.55); mg = __th_lerp(mg, 114, bk * 0.55); mb = __th_lerp(mb, 104, bk * 0.55); }
    // stagnant near-black pools in the hollows
    if (mn < 0.22) { mr *= 0.55; mg *= 0.6; mb *= 0.58; }
    // contamination slicks: frequent sickly chartreuse, hot lime cores
    if (mn > 0.60) { const sk = Math.min(1, (mn - 0.60) * 3.4); mr = __th_lerp(mr, 178, sk * 0.55); mg = __th_lerp(mg, 190, sk * 0.55); mb = __th_lerp(mb, 74, sk * 0.55); }
    if (mn > 0.82) { const hk = (mn - 0.82) / 0.18; mr = __th_lerp(mr, 208, hk * 0.6); mg = __th_lerp(mg, 222, hk * 0.6); mb = __th_lerp(mb, 92, hk * 0.6); }
    const k = mw * 0.95;
    r = __th_lerp(r, mr, k); g = __th_lerp(g, mg, k); b = __th_lerp(b, mb, k);
  }
  // ice-blue frost (suppressed on fresh barrens so cones stay scorched)
  const edge = (hash2(i, j, seed) - 0.5) * 0.025;
  let snow = __th_sstep(snowline - 0.015, snowline + 0.05, e + edge);
  snow *= 1 - __th_sstep(0.05, 0.11, steep) * 0.7;
  snow *= 1 - __th_sstep(0.12, 0.38, barren);
  snow *= 1 - __th_sstep(0.4, 0.8, crystal) * 0.55;
  snow *= 1 - __th_sstep(0.15, 0.5, marsh) * 0.65;
  r = __th_lerp(r, 216, snow); g = __th_lerp(g, 236, snow); b = __th_lerp(b, 250, snow);
  // molten lava with crackling per-pixel flicker
  if (lava > 0.01) {
    const flick = 0.65 + 0.35 * hash2(i * 1.3 + 7, j * 1.1 + 3, seed ^ 0x1a4a);
    const l = Math.min(1, lava) * flick;
    r = __th_lerp(r, 255, l); g = __th_lerp(g, 110, l); b = __th_lerp(b, 26, l);
  }
  return [r, g, b];
}

const THEMES = {
  imperium: {
    id: "imperium",
    label: "Classic",
    icon: "🌍",
    desc: "The classical world: blue oceans, green forests, white peaks.",
    sky: { bg: "#0d1420", hemiSky: 0xbfd4e6, hemiGround: 0x3a4a3a, hemiInt: 0.85, sun: 0xfff1d6, sunInt: 1.75 },
    water: { color: 0x2e6f9e, opacity: 0.72 },
    river: { bank: "#2f5a76", core: "#c4e4f2" },
    flora: { trunk: 0x4a3826, hues: [[0.26, 0.36, 0.42, 0.24]] }, // [hMin,hMax,s,l]: greens
    rock: 0x8a8a90,
    tower: 0xcfc6b4,
    snowline: 0.44,
    pixel: classicPixel,
    features: false, // no grid decorations
  },
  xenon: {
    id: "xenon",
    label: "Xenon",
    icon: "🛸",
    desc: "Sci-fi world: teal seas, blue-shaded wilds, volcanoes, lava, crystal clusters.",
    sky: { bg: "#0a0e24", hemiSky: 0x7fb8d8, hemiGround: 0x2a2440, hemiInt: 0.9, sun: 0xe8f4ff, sunInt: 1.6 },
    water: { color: 0x1a8f9e, opacity: 0.70 },
    river: { bank: "#0f5a68", core: "#b8f0f2" },
    flora: { trunk: 0x3a2a4a, hues: [
      [0.44, 0.52, 0.50, 0.30], [0.44, 0.52, 0.50, 0.30],
      [0.44, 0.52, 0.50, 0.30], [0.44, 0.52, 0.50, 0.30], // teal dominant
      [0.54, 0.62, 0.60, 0.38], // cyan accents
    ] },
    rock: 0x3a3a48,
    tower: 0x5a6274,
    snowline: 0.50, // high frost line: ice caps on true peaks, not whole continents
    pixel: xenonPixel,
    features: true, // volcanoes + lava flows + crystal sites
  },
};

function getTheme(id) {
  return THEMES[id] || THEMES.imperium;
}

```

### Optional Xenon grid decoration and downhill tracing

Original `imperium-offline.html`, lines 1115–1357. Theme-specific grid modifications; check the full dependencies in the source before reusing.

```javascript
function decorateThemeFeatures(map, seed, theme, elevG, moistG, res, W, H) {
  const WH = H || W; // world height (rectangular worlds); falls back square
  const extras = { lavaMask: null, barrenMask: null, crystalMask: null, mistMask: null, flows: [], volcanoes: [], crystals: [], mists: [], maskRes: res, maskW: W, maskH: WH };
  if (!theme.features) return extras;

  const sea = -0.06; // CONFIG.map.seaLevel (kept literal to avoid import cycle)
  const toPxMax = Math.max(res / W, res / WH);
  const sr = mulberry32(seed >>> 0);

  // ---- volcano host territory: mountains preferred, hills fallback ----
  // Single volcano region per map by design.
  let cands = map.territories.filter((t) => !t.isWater && t.terrain === "mountains");
  if (!cands.length) cands = map.territories.filter((t) => !t.isWater && (t.terrain === "hills" || t.terrain === "mountains"));
  if (!cands.length) return extras;
  const hosts = [cands[Math.floor(sr() * cands.length)]];

  const lavaMask = new Float32Array(res * res);
  const barrenMask = new Float32Array(res * res);
  const crystalMask = new Float32Array(res * res);
  const mistMask = new Float32Array(res * res);
  for (const h of hosts) {
    // vent location: jittered around centroid, verified inside the province
    let vx = h.cx, vz = h.cy;
    for (let k = 0; k < 20; k++) {
      const px = h.bbox.x0 + sr() * (h.bbox.x1 - h.bbox.x0);
      const py = h.bbox.y0 + sr() * (h.bbox.y1 - h.bbox.y0);
      if (__th_insidePoly(px, py, h.poly)) { vx = px; vz = py; break; }
    }
    const R1 = 55 + sr() * 25;      // cone radius (world units)
    const rimH = 0.20 + sr() * 0.10;
    const R2 = 16 + sr() * 8;       // crater radius
    const craterD = 0.16 + sr() * 0.08;
    const RB = R1 * 3.9 + 30 + sr() * 40; // scorched barren apron (world units)
    const ci = Math.round((vx / W) * res), cj = Math.round((vz / WH) * res);
    const rp = Math.ceil(R1 * 1.6 * toPxMax);
    for (let j = cj - rp; j <= cj + rp; j++) {
      if (j < 0 || j >= res) continue;
      for (let i = ci - rp; i <= ci + rp; i++) {
        if (i < 0 || i >= res) continue;
        const wx = ((i + 0.5) / res) * W, wz = ((j + 0.5) / res) * WH;
        const d = Math.hypot(wx - vx, wz - vz);
        if (d > R1 * 1.6) continue;
        // rim ring + central bowl
        const ring = Math.exp(-(((d - R1 * 0.5) / (R1 * 0.38)) ** 2));
        const bowl = Math.exp(-((d / R2) ** 2));
        elevG[j * res + i] += rimH * ring - craterD * bowl;
        // lava pool inside the crater, feathered rim
        const l = 1 - __th_sstep(R2 * 0.7, R2 * 1.5, d);
        if (l > 0) lavaMask[j * res + i] = Math.max(lavaMask[j * res + i], l);
      }
    }
    // ---- wide scorched apron: ragged dark barrens, dry sterilized soil ----
    {
      const rpB = Math.ceil(RB * 1.3 * toPxMax);
      for (let j = cj - rpB; j <= cj + rpB; j++) {
        if (j < 0 || j >= res) continue;
        for (let i = ci - rpB; i <= ci + rpB; i++) {
          if (i < 0 || i >= res) continue;
          const wx = ((i + 0.5) / res) * W, wz = ((j + 0.5) / res) * WH;
          const d = Math.hypot(wx - vx, wz - vz);
          if (d > RB * 1.3) continue;
          // ragged edge: solid sterilized core, broken rim so barrens feel natural
          const wob = (hash2(i * 0.9 + 11, j * 0.9 + 7, seed ^ 0xba66) - 0.5) * RB * 0.30;
          const dEff = d + wob * Math.min(1, d / (RB * 0.55));
          const bRagged = 1 - __th_sstep(R1 * 0.7, RB, dEff);
          const bSolid = 1 - __th_sstep(R1 * 1.1, RB * 0.62, d);
          const b = Math.max(bRagged, bSolid);
          const k = j * res + i;
          if (b > 0) {
            if (b > barrenMask[k]) barrenMask[k] = b;
            // sterilize: kill the moisture-driven forest signal on barrens
            moistG[k] -= b * 0.55;
            // ember cracks threading through mid barrens
            if (b > 0.42) {
              const ch = hash2(i * 2.1 + 5, j * 2.1 + 9, seed ^ 0xc4ac);
              if (ch > 0.935) {
                const lv = 0.32 + 0.35 * b;
                if (lv > lavaMask[k]) lavaMask[k] = lv;
              }
            }
          }
        }
      }
    }
    extras.volcanoes.push({ x: vx, z: vz, r: R2, coneR: R1, barrenR: RB });
    // ---- lava flow: steepest descent from the rim to the sea ----
    const flow = traceDownhill(elevG, res, sea, ci, cj, R1 * toPxMax);
    if (flow) {
      extras.flows.push(flow);
      for (const [pi, pj] of flow) {
        for (let dj = -1; dj <= 1; dj++) {
          for (let di = -1; di <= 1; di++) {
            const ni = pi + di, nj = pj + dj;
            if (ni < 0 || nj < 0 || ni >= res || nj >= res) continue;
            lavaMask[nj * res + ni] = Math.max(lavaMask[nj * res + ni], 0.55);
          }
        }
      }
    }
  }

  // ---- crystal sites: moist lowlands, spread out ----
  const moistCands = map.territories.filter((t) => !t.isWater && t.terrain !== "mountains" && (t.moist ?? 0) > 0.05);
  const pool = moistCands.length >= 3 ? moistCands : map.territories.filter((t) => !t.isWater);
  const sites = [];
  if (pool.length) {
    sites.push(pool[Math.floor(sr() * pool.length)]);
    let g2 = 0;
    while (sites.length < Math.min(5, pool.length) && g2++ < 200) {
      let best = null, bd = -1;
      for (let k = 0; k < 12; k++) {
        const c = pool[Math.floor(sr() * pool.length)];
        if (sites.includes(c)) continue;
        let d = Infinity;
        for (const s of sites) d = Math.min(d, (c.cx - s.cx) ** 2 + (c.cy - s.cy) ** 2);
        if (d > bd) { bd = d; best = c; }
      }
      if (best) sites.push(best);
    }
  }
  for (const s of sites) {
    const RC = 100 + sr() * 55; // crystal field radius (world units)
    extras.crystals.push({ x: s.cx, z: s.cy, r: RC });
    // tinted crystal ground so the field reads at map scale, not just 3D gems
    const ci = Math.round((s.cx / W) * res), cj = Math.round((s.cy / WH) * res);
    const rpC = Math.ceil(RC * 1.3 * toPxMax);
    for (let j = cj - rpC; j <= cj + rpC; j++) {
      if (j < 0 || j >= res) continue;
      for (let i = ci - rpC; i <= ci + rpC; i++) {
        if (i < 0 || i >= res) continue;
        const wx = ((i + 0.5) / res) * W, wz = ((j + 0.5) / res) * WH;
        const d = Math.hypot(wx - s.cx, wz - s.cy);
        if (d > RC * 1.3) continue;
        const wob = (hash2(i * 1.1 + 3, j * 1.1 + 29, seed ^ 0xc59a) - 0.5) * RC * 0.5;
        const dEff = d + wob * Math.min(1, d / (RC * 0.6));
        const c = 1 - __th_sstep(RC * 0.32, RC, dEff);
        const k = j * res + i;
        if (c > crystalMask[k]) crystalMask[k] = c;
      }
    }
  }

  extras.lavaMask = lavaMask;
  extras.barrenMask = barrenMask;
  extras.crystalMask = crystalMask;

  // ---- toxic marsh: ONE organic lowland smog basin (the Xenon "wasteland") ----
  // Host: moist lowland province (forest/plains/coast preferred), kept well
  // clear of the volcano + crystal sites so each feature owns its own ground.
  // Shape: 1 central blob + 3 satellite lobes + angular wobble + hash ragged
  // edge — never a circle — feathered to 0 at the rim.
  {
    const vHost = hosts[0];
    const taken = new Set(sites);
    let mPool = map.territories.filter((t) => !t.isWater && t !== vHost && !taken.has(t) &&
      (t.terrain === "forest" || t.terrain === "plains" || t.terrain === "coast") && (t.moist ?? 0) > -0.05);
    if (!mPool.length) mPool = map.territories.filter((t) => !t.isWater && t !== vHost && !taken.has(t));
    if (mPool.length) {
      const vPos = vHost ? { x: vHost.cx, y: vHost.cy } : null;
      const avoid = [];
      if (vPos) avoid.push(vPos);
      for (const s of sites) avoid.push({ x: s.cx, y: s.cy });
      let mHost = null, mBest = -1;
      for (let k = 0; k < 24; k++) {
        const c = mPool[Math.floor(sr() * mPool.length)];
        let d = Infinity;
        for (const a of avoid) d = Math.min(d, (c.cx - a.x) ** 2 + (c.cy - a.y) ** 2);
        // jittered so the same seed set still varies, but distance dominates
        const score = d * (0.75 + sr() * 0.5);
        if (score > mBest) { mBest = score; mHost = c; }
      }
      if (mHost) {
        let mx = mHost.cx, mz = mHost.cy;
        for (let k = 0; k < 20; k++) {
          const px = mHost.bbox.x0 + sr() * (mHost.bbox.x1 - mHost.bbox.x0);
          const py = mHost.bbox.y0 + sr() * (mHost.bbox.y1 - mHost.bbox.y0);
          if (__th_insidePoly(px, py, mHost.poly)) { mx = px; mz = py; break; }
        }
        const RM = 190 + sr() * 90; // basin radius (world units): a few provinces
        const lobes = [{ dx: 0, dz: 0, r: RM, w: 1.0 }];
        for (let L = 0; L < 3; L++) {
          const a = sr() * Math.PI * 2;
          const dd = RM * (0.35 + sr() * 0.40);
          const lr = RM * (0.45 + sr() * 0.30);
          lobes.push({ dx: Math.cos(a) * dd, dz: Math.sin(a) * dd, r: lr, w: 0.72 });
        }
        const ph1 = sr() * Math.PI * 2, ph2 = sr() * Math.PI * 2;
        extras.mists.push({ x: mx, z: mz, r: RM, lobes, ph1, ph2 });
        const ci = Math.round((mx / W) * res), cj = Math.round((mz / WH) * res);
        const rpM = Math.ceil(RM * 1.6 * toPxMax);
        for (let j = cj - rpM; j <= cj + rpM; j++) {
          if (j < 0 || j >= res) continue;
          for (let i = ci - rpM; i <= ci + rpM; i++) {
            if (i < 0 || i >= res) continue;
            const wx = ((i + 0.5) / res) * W, wz = ((j + 0.5) / res) * WH;
            let m = 0;
            for (const lb of lobes) {
              const lx = mx + lb.dx, lz = mz + lb.dz;
              const dxw = wx - lx, dzw = wz - lz;
              const dL = Math.hypot(dxw, dzw);
              if (dL > lb.r * 1.35) continue;
              const ang = Math.atan2(dzw, dxw);
              const wob = (hash2(i * 1.2 + 7, j * 1.2 + 23, seed ^ 0x51a9) - 0.5) * lb.r * 0.38;
              const prox = Math.min(1, dL / (lb.r * 0.55));
              let dEff = dL + wob * prox;
              dEff += (Math.sin(ang * 3 + ph1) * 0.13 + Math.sin(ang * 5 + ph2) * 0.07) * lb.r * prox;
              const cL = (1 - __th_sstep(lb.r * 0.22, lb.r, dEff)) * lb.w;
              if (cL > m) m = cL;
            }
            if (m <= 0) continue;
            m = Math.pow(Math.min(1, m), 1.15);
            const k = j * res + i;
            if (m > mistMask[k]) mistMask[k] = m;
            // boggy: nudge moisture up so the basin stays dank, not arid
            moistG[k] += m * 0.16;
          }
        }
      }
    }
  }
  extras.mistMask = mistMask;
  return extras;
}

function traceDownhill(elevG, res, sea, si, sj, minLenPx) {  let i = Math.max(1, Math.min(res - 2, si)), j = Math.max(1, Math.min(res - 2, sj));
  const path = [[i, j]];
  for (let steps = 0; steps < 600; steps++) {
    let bi = i, bj = j, be = elevG[j * res + i];
    for (let dj = -1; dj <= 1; dj++) {
      for (let di = -1; di <= 1; di++) {
        if (!di && !dj) continue;
        const ne = elevG[(j + dj) * res + (i + di)];
        if (ne < be - 1e-5) { be = ne; bi = i + di; bj = j + dj; }
      }
    }
    if (bi === i && bj === j) break;
    i = bi; j = bj;
    path.push([i, j]);
    if (elevG[j * res + i] < sea) break;
  }
  const ok = elevG[j * res + i] < sea && path.length > (minLenPx || 30);
  return ok ? path : null;
}
```

### Original battle albedo and local snowline

Original `imperium-offline.html`, lines 4255–4341. BattleMap method; requires getTheme, _bilin, _battlePixel, btick, makeFbm, and world.maskAt.

```javascript
  async _paintBattleGround(W, t, x0, x1, z0, z1, H, N, S, HS, sea, maxY, play, ctx, say) {
    const themeId = getTheme(ctx.theme).id;
    // snow on the upper slopes of THIS map's own relief (fraction of span),
    // so exaggerated mountains stay snowy-capped instead of snow-drowned
    const seaY = sea * HS;
    const frac = SNOW_FRAC[t.terrain] ?? 1.1;
    const snowY = seaY + Math.max(1, maxY - seaY) * frac;
    this._snowY = snowY; // flora + rocks dust themselves against this
    const R = 2048;
    const cv = document.createElement("canvas");
    cv.width = R; cv.height = R;
    const c2 = cv.getContext("2d");
    const img = c2.createImageData(R, R);
    const dd = img.data;
    // coarse fields, sampled once per cell: moisture + blotch fbm plus the
    // world masks mapped into battle space. Past the border everything is
    // sampled at the clamped edge point, so the surround freezes the rim
    // palette instead of inventing new blotches or zones out there.
    const MG = 256;
    const P2 = play / 2;
    const mfbm = makeFbm((ctx.seed ^ 0xb311) >>> 0, 3);
    const moistG = new Float32Array(MG * MG), blotG = new Float32Array(MG * MG);
    const lavaG = new Float32Array(MG * MG), barrenG = new Float32Array(MG * MG);
    const crysG = new Float32Array(MG * MG), marshG = new Float32Array(MG * MG);
    for (let j = 0; j < MG; j++) {
      const bzz = ((j + 0.5) / MG - 0.5) * S;
      const czz = Math.max(-P2, Math.min(P2, bzz));
      const wzz = z0 + ((czz + P2) / play) * (z1 - z0);
      for (let i = 0; i < MG; i++) {
        const bxx = ((i + 0.5) / MG - 0.5) * S;
        const cxx = Math.max(-P2, Math.min(P2, bxx));
        const wxx = x0 + ((cxx + P2) / play) * (x1 - x0);
        const oo = j * MG + i;
        moistG[oo] = (t.moist ?? 0) + mfbm(cxx * 0.004 + 31, czz * 0.004 - 17) * 0.9;
        blotG[oo] = mfbm(cxx * 0.0021 + 7, czz * 0.0021 + 53);
        lavaG[oo] = W.maskAt("lava", wxx, wzz);
        barrenG[oo] = W.maskAt("barren", wxx, wzz);
        crysG[oo] = W.maskAt("crystal", wxx, wzz);
        marshG[oo] = W.maskAt("mist", wxx, wzz);
      }
      if ((j & 31) === 31) { say(0.52 + (j / MG) * 0.04, "PAINTING GROUND…"); await btick(); }
    }
    // height field at full texture res (one bilin per texel); slope comes
    // from cheap central differences on this grid instead of extra bilins
    const HG = new Float32Array(R * R);
    for (let j = 0; j < R; j++) {
      const bzz = ((j + 0.5) / R - 0.5) * S;
      for (let i = 0; i < R; i++) {
        HG[j * R + i] = this._bilin(H, N, ((i + 0.5) / R - 0.5) * S, bzz, S);
      }
      if ((j & 255) === 255) { say(0.56 + (j / R) * 0.04, "PAINTING GROUND…"); await btick(); }
    }
    const gridAt = (G, bx, bz) => {
      const fx = ((bx + S / 2) / S) * MG - 0.5, fz = ((bz + S / 2) / S) * MG - 0.5;
      const ix = Math.max(0, Math.min(MG - 2, Math.floor(fx))), iz = Math.max(0, Math.min(MG - 2, Math.floor(fz)));
      const tx = Math.max(0, Math.min(1, fx - ix)), tz = Math.max(0, Math.min(1, fz - iz));
      const a = G[iz * MG + ix], b = G[iz * MG + ix + 1];
      const c = G[(iz + 1) * MG + ix], d = G[(iz + 1) * MG + ix + 1];
      return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
    };
    const tex = S / R; // world units per texel
    for (let j = 0; j < R; j++) {
      const bz = ((j + 0.5) / R - 0.5) * S;
      const jm = Math.max(0, j - 1) * R, jp = Math.min(R - 1, j + 1) * R, jc = j * R;
      for (let i = 0; i < R; i++) {
        const bx = ((i + 0.5) / R - 0.5) * S;
        const o = jc + i;
        const y = HG[o] * HS;
        const im = jc + Math.max(0, i - 1), ip = jc + Math.min(R - 1, i + 1);
        const sx = (HG[ip] - HG[im]) / ((ip - im) * tex) * HS;
        const sz = (HG[jp + i] - HG[jm + i]) / ((jp - jm) / R * tex) * HS;
        const steep = Math.sqrt(sx * sx + sz * sz);
        const mst = gridAt(moistG, bx, bz);
        const blot = gridAt(blotG, bx, bz);
        const lava = gridAt(lavaG, bx, bz);
        const barren = gridAt(barrenG, bx, bz);
        const crystal = gridAt(crysG, bx, bz);
        const marsh = gridAt(marshG, bx, bz);
        const [r, g, b] = this._battlePixel(themeId, y, mst, blot, steep, lava, barren, crystal, marsh, seaY, snowY, ctx.seed, i, j);
        const q = o * 4;
        dd[q] = r; dd[q + 1] = g; dd[q + 2] = b; dd[q + 3] = 255;
      }
      if ((j & 127) === 127) { say(0.60 + (j / R) * 0.08, "PAINTING GROUND…"); await btick(); }
    }
    c2.putImageData(img, 0, 0);
    return cv;
  }
```

### Original battle pixel material blending

Original `imperium-offline.html`, lines 4343–4435. BattleMap method; uses hash2.

```javascript
  _battlePixel(themeId, y, mst, blot, steep, lava, barren, crystal, marsh, seaY, snowY, seed, i, j) {
    const cl = (v) => v < 0 ? 0 : v > 255 ? 255 : v;
    const lp = (a, b, t) => a + (b - a) * t;
    const ss = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
    const n1 = hash2(i, j, seed);
    const n2 = hash2(i * 2.7 + 13, j * 2.7 + 5, seed ^ 0x71ab);
    let r, g, b;
    if (themeId === "xenon") {
      const lush = ss(-0.35, 0.45, mst);
      r = lp(122, 52, lush); g = lp(104, 148, lush); b = lp(150, 140, lush);
      const dry = ss(0.05, -0.45, mst) * ss(-0.2, 0.3, blot + 0.2);
      r = lp(r, 143, dry * 0.55); g = lp(g, 122, dry * 0.55); b = lp(b, 140, dry * 0.55);
      // dirt blotches + pale moss speckle for close-up grain
      const dirt = ss(0.25, 0.6, blot) * (1 - lush * 0.5);
      r = lp(r, 104, dirt * 0.5); g = lp(g, 96, dirt * 0.5); b = lp(b, 112, dirt * 0.5);
      if (n2 > 0.8) { r = lp(r, 150, 0.35); g = lp(g, 158, 0.35); b = lp(b, 150, 0.35); }
      const rock = Math.max(ss(0.5, 1.0, steep) * 0.9, ss(snowY * 0.55, snowY * 0.8, y) * 0.35);
      r = lp(r, 90, rock); g = lp(g, 104, rock); b = lp(b, 134, rock);
      if (y > seaY - 2) { // dark basalt crags: high AND truly steep, so broad
        // high slopes keep ground cover instead of painting a dark moat
        const ba = ss(snowY * 0.72, snowY * 1.0, y) * ss(0.55, 0.95, steep) * 0.7;
        r = lp(r, 42, ba); g = lp(g, 42, ba); b = lp(b, 51, ba);
      }
      const beach = 1 - ss(seaY + 1, seaY + 9, y);
      r = lp(r, 185, beach * 0.6); g = lp(g, 180, beach * 0.6); b = lp(b, 200, beach * 0.6);
      if (barren > 0.02) {
        const bw = Math.min(1, barren + (n1 - 0.5) * 0.25 * barren);
        let br = lp(52, 118, n1), bg = lp(38, 74, n1 * 0.9), bb = lp(46, 60, n1 * 0.6);
        if (n1 < 0.16) { br *= 0.62; bg *= 0.62; bb *= 0.66; }
        const vent = ss(0.55, 0.95, bw);
        br = lp(br, 26, vent * 0.82); bg = lp(bg, 20, vent * 0.82); bb = lp(bb, 28, vent * 0.82);
        const k = Math.max(0, Math.min(1, bw)) * 0.94;
        r = lp(r, br, k); g = lp(g, bg, k); b = lp(b, bb, k);
        if (n2 > 0.93 && bw > 0.3) { const ek = ((n2 - 0.93) / 0.07) * 0.75 * bw; r = lp(r, 255, ek); g = lp(g, 122, ek); b = lp(b, 28, ek); }
      }
      if (crystal > 0.02) {
        const cw = Math.min(1, crystal);
        let cr = 58, cg = 188, cb = 212;
        if (n2 > 0.78) { cr = 235; cg = 255; cb = 255; }
        else if (n1 < 0.2) { cr = 150; cg = 110; cb = 255; }
        const k = cw * 0.95;
        r = lp(r, cr, k); g = lp(g, cg, k); b = lp(b, cb, k);
        const rim = ss(0.04, 0.22, cw) * (1 - ss(0.42, 0.72, cw));
        r = lp(r, 122, rim * 0.62); g = lp(g, 96, rim * 0.62); b = lp(b, 255, rim * 0.62);
      }
      if (marsh > 0.02) {
        const mw = Math.min(1, marsh);
        let mr = lp(64, 102, n1), mg = lp(68, 100, n1 * 0.9), mb = lp(50, 64, n1 * 0.7);
        if (blot > 0.3) { const bk = Math.min(1, (blot - 0.3) * 2.4); mr = lp(mr, 118, bk * 0.55); mg = lp(mg, 114, bk * 0.55); mb = lp(mb, 104, bk * 0.55); }
        if (n1 < 0.22) { mr *= 0.55; mg *= 0.6; mb *= 0.58; }
        if (n1 > 0.6) { const sk = Math.min(1, (n1 - 0.6) * 2.6); mr = lp(mr, 178, sk * 0.55); mg = lp(mg, 190, sk * 0.55); mb = lp(mb, 74, sk * 0.55); }
        const k = mw * 0.95;
        r = lp(r, mr, k); g = lp(g, mg, k); b = lp(b, mb, k);
      }
      if (lava > 0.02) {
        const l = Math.min(1, lava) * (0.65 + 0.35 * n2);
        r = lp(r, 255, l); g = lp(g, 110, l); b = lp(b, 26, l);
      }
      let snow = ss(snowY - 4, snowY + 14, y + (n1 - 0.5) * 10);
      snow *= 1 - ss(1.1, 1.9, steep) * 0.65; // snow holds on shelves, sheds on cliffs
      snow *= 1 - ss(0.12, 0.38, barren);
      r = lp(r, 216, snow); g = lp(g, 236, snow); b = lp(b, 250, snow);
    } else {
      // classic: meadow greens, tilled dirt blotches, granite, snowfields
      const lush = ss(-0.35, 0.45, mst);
      r = lp(158, 80, lush); g = lp(139, 122, lush); b = lp(90, 66, lush);
      const dry = ss(0.05, -0.45, mst) * ss(-0.3, 0.25, blot + 0.15);
      r = lp(r, 150, dry * 0.5); g = lp(g, 128, dry * 0.5); b = lp(b, 84, dry * 0.5);
      const meadow = ss(0.3, 0.65, blot) * lush;
      r = lp(r, 112, meadow * 0.45); g = lp(g, 140, meadow * 0.45); b = lp(b, 74, meadow * 0.45);
      if (n2 > 0.82) { r = lp(r, 168, 0.3); g = lp(g, 168, 0.3); b = lp(b, 120, 0.3); } // dry grass flecks
      if (n2 < 0.14) { r = lp(r, 96, 0.4); g = lp(g, 82, 0.4); b = lp(b, 62, 0.4); } // dark soil flecks
      const rock = Math.max(ss(0.5, 1.0, steep), ss(snowY * 0.6, snowY * 0.85, y) * 0.4);
      r = lp(r, 112, rock); g = lp(g, 106, rock); b = lp(b, 100, rock);
      const beach = 1 - ss(seaY + 1, seaY + 9, y);
      r = lp(r, 203, beach * 0.6); g = lp(g, 183, beach * 0.6); b = lp(b, 138, beach * 0.6);
      let snow = ss(snowY - 4, snowY + 14, y + (n1 - 0.5) * 10);
      snow *= 1 - ss(0.9, 1.6, steep) * 0.8;
      r = lp(r, 226, snow); g = lp(g, 231, snow); b = lp(b, 238, snow);
    }
    // underwater bed: dark weed + mud
    if (y < seaY + 1) {
      const depth = Math.min(1, (seaY + 1 - y) / 40);
      if (themeId === "xenon") { r = lp(r, 30, 0.6 + depth * 0.3); g = lp(g, 120, 0.6 + depth * 0.3); b = lp(b, 110, 0.6 + depth * 0.3); }
      else { r = lp(r, 52, 0.6 + depth * 0.3); g = lp(g, 78, 0.6 + depth * 0.3); b = lp(b, 62, 0.6 + depth * 0.3); }
    }
    // shoreline foam ring
    const foam = 1 - ss(1.5, 5, Math.abs(y - seaY));
    r = lp(r, 235, foam * 0.35); g = lp(g, 242, foam * 0.35); b = lp(b, 240, foam * 0.35);
    // close-up grain
    const gr = 0.92 + n1 * 0.16;
    return [cl(r * gr), cl(g * gr), cl(b * gr)];
  }
```

### Original battlefield water plane and shader

Original `imperium-offline.html`, lines 3848–3886. Partial load method; requires THREE, th.water, sea, HS and the shared wind/time uniform.

```javascript
    // ---- water: always present — it hides the surround dip, plus any
    // lakes / sea inside. A wide sheet (edge lost in fog) with a gentle
    // vertex swell + faint rippled sun-glitter. Ripple wavelengths stay
    // several times the mesh quads so the swell never aliases into dots.
    const seaY = sea * HS;
    {
      const wg = new THREE.PlaneGeometry(60000, 60000, 192, 192);
      wg.rotateX(-Math.PI / 2);
      wg.translate(0, seaY + 4, 0);
      const wmat = new THREE.MeshPhongMaterial({
        color: th.water.color, transparent: true, opacity: th.water.opacity,
        shininess: 150, specular: 0x7fa8c8, depthWrite: false,
      });
      wmat.onBeforeCompile = (sh) => {
        sh.uniforms.uTime = this._windTime;
        sh.vertexShader = "uniform float uTime;\nvarying vec2 vWPos;\n" + sh.vertexShader.replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          vWPos = position.xz;
          transformed.y += (sin(position.x * 0.004 + uTime * 0.9) + cos(position.z * 0.005 + uTime * 0.7)) * 2.5;`
        );
        sh.fragmentShader = "uniform float uTime;\nvarying vec2 vWPos;\n" + sh.fragmentShader.replace(
          "#include <normal_fragment_begin>",
          `#include <normal_fragment_begin>
          // low-frequency ripple (wavelengths >= 3x the water mesh quads so
          // the vertex-interpolated coords can't alias into dots)
          float wdist = distance(cameraPosition, vec3(vWPos.x, 0.0, vWPos.y));
          float wfade = 1.0 - smoothstep(6000.0, 14000.0, wdist);
          normal = normalize(normal + wfade * vec3(
            sin(vWPos.x * 0.008 + uTime * 1.1) * 0.035 + sin(vWPos.x * 0.012 + vWPos.y * 0.010 + uTime * 0.6) * 0.015,
            0.0,
            cos(vWPos.y * 0.007 + uTime * 0.9) * 0.035 + cos(vWPos.x * 0.011 - vWPos.y * 0.009 + uTime * 0.5) * 0.015));`
        );
      };
      wmat.customProgramCacheKey = () => "battleWater";
      const wm = new THREE.Mesh(wg, wmat);
      wm.receiveShadow = false; // a 60k-unit sheet inside a 14k-unit shadow frustum would acne into dots
      this.scene.add(wm);
    }
```

## Phase 05 — Forest distribution, real 3D mesh and performance

### Copyable Perchance prompt

Complete the reusable terrain template with actual GPU-rendered geometry and data-driven scenery. Reuse the original grove-noise approach to produce clustered forests separated by open meadows rather than uniform random trees. Scale the count by area and moisture, respect biome-specific density, exclude submerged ground and optional hazardous masks, and apply the alpine treeline. Sample the final local height field when placing trees and rocks; additionally reject water and excessive slopes using the final modified terrain (the original initial tree water test samples the strategic field). Use instanced tree and rock meshes, deterministic variant selection and optional GPU wind. The source retains a mutable foliage PRNG on the renderer; reset or replace it with a stable per-region RNG for repeatable regeneration. Create terrain LOD meshes that all sample the same field. Use the original 512/256/128 battle mesh tiers only as a desktop reference; offer lower mobile settings, appropriate culling and staged generation. In streamed worlds use compatible edge samples/stitching between adjacent LODs and world-coordinate prop seeds. Preserve existing physics, terrain collision, object placement and game logic; verify no floating scenery, buried props, cracks, or inconsistent terrain heights. Include a diagnostics panel and seed/preset regeneration controls, with no invented FPS target results.

### Source code references

### Original campaign terrain mesh

Original `imperium-offline.html`, lines 2570–2615. MapRenderer method; requires THREE, class state, CONFIG and texture.

```javascript
  _buildTerrain() {
    const MW = this.map.worldW, MH = this.map.worldH;
    const seg = COARSE ? CONFIG.webgl.segMobile : CONFIG.webgl.segDesktop;
    const H = CONFIG.webgl.heightScale;
    // manual grid so vertices line up exactly with uv (u=x/MW, v=1-z/MH)
    const n = seg + 1;
    const posArr = new Float32Array(n * n * 3);
    const uvArr = new Float32Array(n * n * 2);
    let p = 0, q = 0;
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        const x = (i / seg) * MW, z = (j / seg) * MH;
        posArr[p++] = x; posArr[p++] = this.heightAt(x, z) * H; posArr[p++] = z;
        uvArr[q++] = i / seg; uvArr[q++] = 1 - j / seg;
      }
    }
    const idx = new Uint32Array(seg * seg * 6);
    let k = 0;
    for (let j = 0; j < seg; j++) {
      for (let i = 0; i < seg; i++) {
        const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
        idx[k++] = a; idx[k++] = c; idx[k++] = b;
        idx[k++] = b; idx[k++] = c; idx[k++] = d;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(posArr, 3));
    g.setAttribute("uv", new THREE.BufferAttribute(uvArr, 2));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    g.computeVertexNormals();
    const mat = new THREE.MeshStandardMaterial({
      roughness: 1, metalness: 0, flatShading: true,
    });
    if (this.terrainBmp) {
      const tex = new THREE.CanvasTexture(this.terrainBmp);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 4;
      mat.map = this.showTerrain ? tex : null;
      if (!this.showTerrain) mat.color.set(0x66704f);
      this._albedoTex = tex;
    }
    const mesh = new THREE.Mesh(g, mat);
    mesh.receiveShadow = true;
    this.terrainMesh = mesh;
    this.world.add(mesh);
  }
```

### Original local height sampler

Original `imperium-offline.html`, lines 3559–3572. BattleMap method; verify this._n, _heights and _S are initialized.

```javascript
  heightAt(bx, bz) {
    const n = this._n, H = this._heights;
    if (!H) return 0;
    const S = this._S;
    const fx = ((bx + S / 2) / S) * n - 0.5;
    const fz = ((bz + S / 2) / S) * n - 0.5;
    const ix = Math.max(0, Math.min(n - 2, Math.floor(fx)));
    const iz = Math.max(0, Math.min(n - 2, Math.floor(fz)));
    const tx = Math.max(0, Math.min(1, fx - ix));
    const tz = Math.max(0, Math.min(1, fz - iz));
    const a = H[iz * n + ix], b = H[iz * n + ix + 1];
    const c = H[(iz + 1) * n + ix], d = H[(iz + 1) * n + ix + 1];
    return (a * (1 - tx) + b * tx) * (1 - tz) + (c * (1 - tx) + d * tx) * tz;
  }
```

### Original three-tier battlefield mesh and treeline

Original `imperium-offline.html`, lines 3806–3847. Partial load method; needs _paintBattleGround, heightAt and THREE.

```javascript
    // ---- ground: 3-level LOD (near/mid/far swap by camera distance) ----
    const alb = await this._paintBattleGround(W, t, x0, x1, z0, z1, H, N, S, HS, sea, maxY, play, ctx, say);
    // alpine treeline on massif maps: forest holds the foothills, rock and
    // snow own the cone (flat maps keep every tree — line is +Infinity)
    this._treeLine = (t.terrain === "mountains") ? sea * HS + (maxY - sea * HS) * TREELINE_FRAC : Infinity;
    const tex = new THREE.CanvasTexture(alb);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const groundMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0, flatShading: false });
    const lod = new THREE.LOD();
    for (const [seg, dist] of [[512, 0], [256, 9000], [128, 13000]]) {
      const n = seg + 1;
      const pos = new Float32Array(n * n * 3), uv = new Float32Array(n * n * 2);
      let p = 0, q = 0;
      for (let j = 0; j < n; j++) {
        for (let i = 0; i < n; i++) {
          const bx = (i / seg - 0.5) * S, bz = (j / seg - 0.5) * S;
          pos[p++] = bx; pos[p++] = this.heightAt(bx, bz) * HS; pos[p++] = bz;
          uv[q++] = i / seg; uv[q++] = 1 - j / seg;
        }
      }
      const idx = new Uint32Array(seg * seg * 6);
      let k = 0;
      for (let j = 0; j < seg; j++) {
        for (let i = 0; i < seg; i++) {
          const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
          idx[k++] = a; idx[k++] = c; idx[k++] = b;
          idx[k++] = b; idx[k++] = c; idx[k++] = d;
        }
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
      g.setIndex(new THREE.BufferAttribute(idx, 1));
      g.computeVertexNormals();
      const m = new THREE.Mesh(g, groundMat);
      m.receiveShadow = true;
      lod.addLevel(m, dist);
      if ((seg & 255) === 0) { say(0.70, "LAYING TERRAIN…"); await btick(); }
    }
    this.scene.add(lod);
    this._tex = tex;
```

### Original biome-scaled grove placement

Original `imperium-offline.html`, lines 3890–3924. Partial load method; requires local/world coordinates, density constants, W.maskAt, _treeLine, and seeded RNG. Do not assume this excerpt is standalone.

```javascript
    // ---- flora + rocks: scaled to the province's own cover ----
    // Big field, thinned groves: trees cluster in stands with open meadows
    // between (armies need maneuver room), at ~1/3 the old per-area density.
    // Prop counts hold constant per-area density: they scale with the actual
    // playable square (playF^2), not with the province's absolute area.
    const areaF = playF * playF;
    const moistF = 0.7 + Math.max(0, Math.min(1, (t.moist ?? 0) + 0.4));
    let treeN = Math.round((TREE_BASE[t.terrain] ?? 40) * areaF * moistF * 24);
    if (mistMax > 0.3) treeN = Math.round(treeN * 0.3); // drowned marsh: stragglers
    const rockN = Math.round((ROCK_BASE[t.terrain] ?? 4) * areaF * 32);
    const grove = makeFbm((ctx.seed ^ 0x9711) >>> 0, 2); // grove/clearing mask
    const groveKeep = (wx, wz) => {
      const g = grove(wx * 0.008, wz * 0.008); // broad stands + open meadows
      const p = 0.22 + 0.78 * Math.max(0, Math.min(1, (g + 0.35) / 0.8));
      return fr() < p;
    };
    const dummy = new THREE.Object3D();
    const frand = mulberry32((ctx.seed ^ 0xf07e) >>> 0);
    const fr = () => { this._frs = (this._frs === undefined ? (ctx.seed ^ 0xbeef) >>> 0 : this._frs) >>> 0; this._frs = (Math.imul(this._frs, 1664525) + 1013904223) >>> 0; return this._frs / 4294967296; };
    const toBattle = (wx, wz) => [((wx - x0) / (x1 - x0) - 0.5) * play, ((wz - z0) / (z1 - z0) - 0.5) * play];
    const trees = [];
    let guard = 0;
    while (trees.length < Math.min(9000, treeN) && guard++ < treeN * 14) {
      const wx = x0 + fr() * (x1 - x0), wz = z0 + fr() * (z1 - z0);
      const inside = bInsidePoly(wx, wz, t.poly);
      if (!inside && fr() > 0.22) continue; // sparse spill past the border
      const e = W.heightAt(wx, wz);
      if (e < sea + 0.004) continue; // not in the drink
      if (W.maskAt("lava", wx, wz) > 0.35) continue;
      if (!groveKeep(wx, wz)) continue; // clearings between stands
      const [bx, bz] = toBattle(wx, wz);
      const gy = this.heightAt(bx, bz) * HS - 1;
      if (gy > (this._treeLine ?? Infinity)) continue; // above the treeline: bare rock + snow
      trees.push([bx, bz, 0.9 + fr() * 1.3, gy]);
    }
```

## Integration checklist

- Choose finite battlefields or continuous streamed terrain before adapting the code.
- Preserve original seeded field shapes and tune frequency/amplitude together when changing world units.
- Use one authoritative height field/sampler for geometry, collisions, textures, water, and scenery.
- Strategic map texture rivers do not carve physical waterways. Pond depressions are not a complete lake system.
- Do not mistake source code fragments for an independent tested library. Test dependencies, determinism, seams, object placement and performance in the target engine.
- Keep existing save compatibility in any existing game; change the generator version explicitly when necessary.

Original source: `imperium-offline.html`. No modifications to the uploaded game or GitHub repository were made by this extraction.
