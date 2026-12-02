// Shot plan for "The Rainmaker Who Drowned San Diego" â€” Arabic voiceover, 69.25 s, 30 fps.
// Staging: dry basin (origin, r=58) â€¢ dam wall x=-62 â€¢ tower (10,0,-14) â€¢ bridge (18,0,12)
//          plaza + council table (46,0,52) â€¢ town x=78..102

export const FPS = 30, TOTAL = 2078, DECK = 0;

export const SHOTS = [
  { id: 'dry',       a: 0,    b: 140,  light: 'day' },
  { id: 'reservoir', a: 141,  b: 248,  light: 'day' },
  { id: 'arrive',    a: 249,  b: 392,  light: 'day' },
  { id: 'offer',     a: 393,  b: 590,  light: 'day' },
  { id: 'build',     a: 591,  b: 745,  light: 'day' },
  { id: 'nothing',   a: 746,  b: 850,  light: 'day' },
  { id: 'cloud',     a: 851,  b: 975,  light: 'storm' },
  { id: 'flood',     a: 976,  b: 1120, light: 'storm' },
  { id: 'dam',       a: 1121, b: 1245, light: 'storm' },
  { id: 'loss',      a: 1246, b: 1305, light: 'storm' },
  { id: 'defiant',   a: 1306, b: 1488, light: 'storm' },
  { id: 'court',     a: 1489, b: 1635, light: 'dusk' },
  { id: 'verdict',   a: 1636, b: 1755, light: 'dusk' },
  { id: 'empty',     a: 1756, b: 1912, light: 'dusk' },
  { id: 'outro',     a: 1913, b: 2077, light: 'dusk' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));

// ---------- lights ----------
export const LIGHTS = {
  day: { az: 118, el: 46, sky: '#cfe0f2', ground: '#b0895a', hemi: 0.95, sun: '#fff0d6', sunI: 1.90,
    fog: '#e8d9bd', fogNear: 110, fogFar: 780, skyTop: '#4d88c6', skyHor: '#ecdcc0', sunDisc: '#fff6dc', sunSize: 0.004,
    sat: 1.06, waterDeep: '#3a5a52', waterShal: '#7d8f76', glint: '#f2fbff', vig: 0.22, shadowExt: 110 },
  storm: { az: 104, el: 30, sky: '#9aa8b6', ground: '#4f4a3c', hemi: 0.94, sun: '#d6dfe8', sunI: 1.15,
    fog: '#93a0ac', fogNear: 48, fogFar: 420, skyTop: '#3a4552', skyHor: '#93a0ac',
    sat: 0.86, lift: '#1d262e', waterDeep: '#36504a', waterShal: '#5c7060', glint: '#cfd8cc', vig: 0.34, shadowExt: 95 },
  dusk: { az: 6, el: 7, sky: '#a094cc', ground: '#6a4c40', hemi: 1.02, sun: '#ffb267', sunI: 2.05,
    fog: '#e2a97a', fogNear: 60, fogFar: 620, skyTop: '#5c5c9c', skyHor: '#ffc483', sunDisc: '#fff0c8', sunSize: 0.003,
    sat: 1.14, gain: '#fff2e2', lift: '#3a2a20', waterDeep: '#3f4a3c', waterShal: '#8a7050', glint: '#ffe2a8', vig: 0.3, shadowExt: 90 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'dry') { L.shadowExt = lerp(90, 130, smooth(ramp(f, 20, 120))); L.sat = 1.02; }
  if (S.id === 'dam') L.shadowExt = 100;
  if (S.id === 'outro') L.sunI = lerp(2.45, 1.5, smooth(ramp(f, 1913, 2077)));
  if (S.id === 'empty') L.sunI = lerp(2.45, 1.9, smooth(ramp(f, 1756, 1912)));
  return L;
};

// ---------- cameras ----------
const CAMS = {
  dry: [
    { f: 0,   pos: [8.0, 1.32, 21.4], look: [-13.0, 0.52, 12.2], fov: 46 },
    { f: 70,  pos: [6.6, 1.26, 20.2], look: [-13.3, 0.48, 12.0], fov: 44 },
    { f: 140, pos: [5.4, 1.20, 19.2], look: [-13.5, 0.44, 11.8], fov: 42 },
  ],
  reservoir: [
    { f: 141, pos: [20.0, 21.0, 66.0], look: [-30.0, 3.4, 10.0], fov: 47 },
    { f: 200, pos: [16.0, 23.0, 60.0], look: [-34.0, 3.2, 8.0], fov: 44 },
    { f: 248, pos: [12.0, 25.0, 54.0], look: [-38.0, 3.0, 6.0], fov: 42 },
  ],
  arrive: [
    { f: 249, pos: [51.0, 2.05, 63.0], look: [47.3, 1.16, 55.2], fov: 35 },
    { f: 320, pos: [50.2, 1.95, 61.6], look: [47.1, 1.14, 54.6], fov: 31 },
    { f: 392, pos: [49.6, 1.88, 60.6], look: [47.0, 1.13, 54.2], fov: 28 },
  ],
  offer: [
    { f: 393, pos: [49.4, 1.88, 60.4], look: [46.8, 1.16, 53.6], fov: 29 },
    { f: 470, pos: [48.9, 1.84, 59.6], look: [46.6, 1.15, 53.0], fov: 26 },
    { f: 590, pos: [48.4, 1.80, 58.8], look: [46.4, 1.14, 52.6], fov: 24, roll: 1.5 },
  ],
  build: [
    { f: 591, pos: [21.4, 3.00, 4.6], look: [11.4, 2.35, -8.6], fov: 46 },
    { f: 670, pos: [20.2, 3.30, 3.0], look: [11.4, 2.65, -8.6], fov: 44 },
    { f: 745, pos: [19.2, 3.60, 1.6], look: [11.4, 2.95, -8.6], fov: 42 },
  ],
  nothing: [
    { f: 746, pos: [16.6, 1.28, 8.0], look: [11.2, -0.44, -0.6], fov: 38 },
    { f: 800, pos: [15.7, 1.22, 6.9], look: [11.2, -0.48, -0.4], fov: 36 },
    { f: 850, pos: [15.0, 1.16, 6.0], look: [11.2, -0.52, -0.2], fov: 34 },
  ],
  cloud: [
    { f: 851, pos: [26.0, 2.60, 9.0], look: [6.0, 9.0, -20.0], fov: 54 },
    { f: 915, pos: [25.0, 2.70, 8.0], look: [5.0, 10.2, -21.0], fov: 55 },
    { f: 975, pos: [24.2, 2.80, 7.2], look: [4.0, 11.2, -22.0], fov: 56 },
  ],
  flood: [
    { f: 976,  pos: [33.5, 8.6, 2.5], look: [14.0, 4.9, 15.0], fov: 47 },
    { f: 1050, pos: [31.0, 8.2, 3.6], look: [14.0, 4.8, 14.4], fov: 44 },
    { f: 1120, pos: [28.6, 7.8, 4.6], look: [14.0, 4.7, 13.9], fov: 41 },
  ],
  dam: [
    { f: 1121, pos: [-93.0, 8.20, 26.0], look: [-62.0, 7.2, 5.0], fov: 42 },
    { f: 1185, pos: [-89.0, 7.80, 22.0], look: [-62.0, 7.5, 4.8], fov: 41 },
    { f: 1245, pos: [-85.0, 7.40, 18.0], look: [-62.0, 7.8, 4.6], fov: 40 },
  ],
  loss: [
    { f: 1246, pos: [7.8, 7.20, 34.4], look: [6.2, 5.42, 26.6], fov: 30 },
    { f: 1276, pos: [7.5, 7.12, 33.6], look: [6.2, 5.40, 26.6], fov: 27 },
    { f: 1305, pos: [7.3, 7.05, 33.0], look: [6.2, 5.38, 26.6], fov: 24 },
  ],
  defiant: [
    { f: 1306, pos: [49.0, 2.05, 61.4], look: [46.2, 1.20, 53.9], fov: 34 },
    { f: 1400, pos: [48.5, 2.00, 60.2], look: [46.2, 1.19, 53.6], fov: 31 },
    { f: 1488, pos: [48.1, 1.96, 59.2], look: [46.2, 1.18, 53.3], fov: 28, roll: -2 },
  ],
  court: [
    { f: 1489, pos: [46.4, 2.02, 60.4], look: [46.2, 1.26, 50.2], fov: 47 },
    { f: 1560, pos: [46.4, 1.99, 59.6], look: [46.2, 1.25, 50.2], fov: 44 },
    { f: 1635, pos: [46.4, 1.96, 58.8], look: [46.2, 1.24, 50.2], fov: 41 },
  ],
  verdict: [
    { f: 1636, pos: [46.9, 1.98, 58.2], look: [46.8, 1.26, 50.3], fov: 44 },
    { f: 1700, pos: [46.9, 1.95, 57.5], look: [46.8, 1.25, 50.3], fov: 41 },
    { f: 1755, pos: [46.9, 1.92, 56.9], look: [46.8, 1.24, 50.3], fov: 38 },
  ],
  empty: [
    { f: 1756, pos: [48.4, 2.14, 57.6], look: [46.0, 0.40, 52.9], fov: 38 },
    { f: 1835, pos: [48.2, 2.08, 57.2], look: [45.95, 0.36, 52.9], fov: 36 },
    { f: 1912, pos: [48.0, 2.02, 56.8], look: [45.9, 0.32, 52.9], fov: 34, roll: 1.2 },
  ],
  outro: [
    { f: 1913, pos: [-27.0, 1.75, 21.6], look: [-14.2, 0.62, 10.8], fov: 40 },
    { f: 2000, pos: [-26.2, 1.90, 20.4], look: [-14.3, 0.56, 10.6], fov: 36 },
    { f: 2077, pos: [-25.6, 2.05, 19.4], look: [-14.4, 0.50, 10.4], fov: 33 },
  ],
};
const KICKS = [{ f: 1192, a: 0.05 }, { f: 1206, a: 0.07 }, { f: 1306, a: 0.03 }, { f: 1758, a: 0.03 }];

export const camAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id];
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else for (let i = 0; i < K.length - 1; i++) if (f >= K[i].f && f <= K[i + 1].f) {
    const t = smooth((f - K[i].f) / (K[i + 1].f - K[i].f)), a = K[i], b = K[i + 1];
    c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
  }
  for (const k of KICKS) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2]; c.roll = (c.roll || 0) + s * 18; } }
  c.flash = 0;
  if (S.id === 'dam') c.shadowAt = [-54, 9, 0];
  if (S.id === 'court' || S.id === 'verdict' || S.id === 'empty') c.shadowAt = [46, 1.6, 52];
  if (S.id === 'dry' || S.id === 'reservoir') c.shadowAt = [-10, 1, 12];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const HERO_P = [46.2, 1.5, 53.9], COUNCIL = [46.4, 1.6, 50.2];
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f);
  switch (S.id) {
    case 'dry': return { focus: dist(C.pos, [-13, 0.7, 11.6]), cinf: lerp(10, 4, smooth(ramp(f, 40, 140))) };
    case 'reservoir': return { focus: dist(C.pos, [-58, 8, 2]), cinf: 6 };
    case 'arrive': return { focus: dist(C.pos, [47.2, 1.6, 55.0]), cinf: 11 };
    case 'offer': return { focus: dist(C.pos, [46.6, 1.5, 53.4]), cinf: 13 };
    case 'build': return { focus: dist(C.pos, [9.5, 6.0, -13.5]), cinf: lerp(8, 3.5, ramp(f, 620, 745)) };
    case 'nothing': return { focus: dist(C.pos, [11.4, 1.8, 0.0]), cinf: 10 };
    case 'cloud': return { focus: dist(C.pos, [3, 12, -24]), cinf: 4 };
    case 'flood': return { focus: dist(C.pos, [17, 5, 12]), cinf: 6 };
    case 'dam': return { focus: dist(C.pos, [-58, 8, 0]), cinf: 5 };
    case 'loss': return { focus: dist(C.pos, [6, Math.max(-2, -2.6 + worldAt(f).water * 8.1), 26]), cinf: 4.5 };
    case 'defiant': return { focus: dist(C.pos, HERO_P), cinf: 9 };
    case 'court': return { focus: dist(C.pos, COUNCIL), cinf: 9 };
    case 'verdict': return { focus: dist(C.pos, [47.0, 1.5, 50.4]), cinf: 8 };
    case 'empty': return { focus: dist(C.pos, [45.75, 0.12, 52.9]), cinf: 4 };
    case 'outro': return { focus: dist(C.pos, [-14.3, 0.3, 10.8]), cinf: lerp(7, 3, smooth(ramp(f, 1940, 2077))) };
  }
  return { focus: 10, cinf: 0 };
};

// ---------- world state (pure function of frame) ----------
export const worldAt = (f) => {
  const rainIn = smooth(ramp(f, 880, 950)) * (1 - smooth(ramp(f, 1500, 1590))) + smooth(ramp(f, 1935, 2015));
  const water = smooth(ramp(f, 900, 1010)) * 0.86 + smooth(ramp(f, 1070, 1210)) * 0.14 - smooth(ramp(f, 1300, 1400)) * 1.02;
  return {
    rain: clamp(rainIn), water: clamp(water),
    cloud: smooth(ramp(f, 851, 910)),
    spread: smooth(ramp(f, 995, 1105)) * (1 - smooth(ramp(f, 1246, 1300))),
    dam: smooth(ramp(f, 1180, 1240)),
    surge: smooth(ramp(f, 1188, 1240)) * (1 - smooth(ramp(f, 1240, 1252))) * 1.25,
    wet: smooth(ramp(f, 910, 1020)),
    debris: smooth(ramp(f, 990, 1060)) * (1 - smooth(ramp(f, 1450, 1520))),
    papers: f >= 1756 && f <= 1912 ? smooth(ramp(f, 1766, 1820)) : 0,
    towerSmoke: clamp(smooth(ramp(f, 640, 700)) * (1 - smooth(ramp(f, 846, 868)))),
    flash: 0,
  };
};

// ---------- actors ----------
const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;
const BASIN_R = 66;
const floorY = (x, z) => { const r = Math.hypot(x, z); return r < BASIN_R ? -2.2 * Math.pow(1 - r / BASIN_R, 1.4) : 0; };
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1] + floorY(pos[0], pos[2]), z: pos[2], ground: floorY(pos[0], pos[2]), ...extra });

export const actorsAt = (f, T) => {
  const S = shotAt(f), out = [];
  const tint = S.light === 'storm' ? '#c4d0dc' : S.light === 'dusk' ? '#ffe0c6' : '#fffdf7';
  const hero = (o = {}, pos = [47.0, DECK, 55.6], extra = {}) =>
    out.push(R(T, 'wood', { seed: 3, expr: 'stern', facing: 1, blink: blinkAt(f, 3), ...o }, pos, { tint, ...extra }));
  const council = (expr, seed0 = 0) => {
    const list = [
      ['mayor', 45.2, 49.4, seed0 + 1, 'stern', -1],
      ['banker', 46.4, 49.2, seed0 + 2, 'stern', 1],
      ['civC', 47.6, 49.45, seed0 + 3, 'squint', -1],
    ];
    for (const [who, x, z, sd, ex, fac] of list)
      out.push(R(T, who, { seed: sd, expr: ex, facing: fac, blink: blinkAt(f, sd), L: 'hang', R: 'hip' }, [x, DECK, z], { tint }));
  };

  switch (S.id) {
    case 'arrive': {
      const walk = smooth(ramp(f, 249, 330));
      const stepOn = f < 335 ? q((f % 22) / 22) : 0;
      hero({ step: stepOn, look: 0.35, L: 'hang', R: 'hip', expr: 'neutral' },
        [47.55, DECK, lerp(58.6, 55.6, walk)], { tint });
      council('stern', 20);
      break;
    }
    case 'offer': {
      hero({ look: 0.25, L: 'point', R: 'hip', expr: f > 505 ? 'grin' : 'neutral', tilt: q(1.2 * Math.sin(f * 0.6), 1) }, [47.55, DECK, 55.6], { tint });
      council(f > 500 ? 'smile' : 'stern', 20);
      // the blank sheet on the table
      out.push({ key: 'paper' + q(Math.sin(f * 0.4)), draw: (p) => T.fxPaper(p), x: 46.3, y: 0.68, z: 51.9, s: 0.30, order: 6, blob: false, shadow: true, tint, roll: 1.5 });
      break;
    }
    case 'build': {
      hero({ look: -0.35, L: 'hip', R: 'lift', expr: 'grin', tilt: q(1.5 * Math.sin(f * 0.4), 1) }, [11.6, DECK, -7.6], { tint });
      out.push(R(T, 'workA', { seed: 41, expr: 'neutral', L: 'up', R: 'hip', facing: 1, blink: blinkAt(f, 41) }, [9.6, DECK, -5.2], { tint }));
      out.push(R(T, 'workB', { seed: 42, expr: 'neutral', L: 'hip', R: 'up', facing: -1, blink: blinkAt(f, 42) }, [13.2, DECK, -4.8], { tint }));
      break;
    }
    case 'nothing': {
      hero({ look: -0.15, L: 'cross', R: 'hip', expr: 'stubborn' }, [11.4, DECK, -0.8], { tint });
      const l = (s) => q(Math.abs(Math.sin((f + s) * 0.55)) * 0.03, 3);
      out.push(R(T, 'farmer', { seed: 31, L: 'point', R: 'belly', expr: 'laugh', facing: -1, bob: l(0), tilt: q(-3 + 3 * Math.sin(f * 0.5), 1), blink: 0, seed: 31 }, [9.6, DECK, 1.8], { tint }));
      out.push(R(T, 'workA', { seed: 32, L: 'belly', R: 'belly', expr: 'laugh', facing: -1, bob: l(5), tilt: q(5 * Math.sin(f * 0.55 + 1), 1), blink: 0 }, [13.2, DECK, 2.2], { tint }));
      out.push(R(T, 'banker', { seed: 33, L: 'temple', R: 'hang', expr: 'grin', facing: 1, swirl: q((f * 0.35) % 6.283, 1), blink: blinkAt(f, 33) }, [12.3, DECK, -1.8], { tint }));
      break;
    }
    case 'cloud': {
      hero({ look: -0.75, L: 'hang', R: 'point', expr: 'grin', tilt: q(-3 + 1.5 * Math.sin(f * 0.3), 1) }, [12.4, DECK, -1.2], { tint });
      break;
    }
    case 'defiant': {
      hero({ expr: f < 1400 ? 'stubborn' : 'grin', L: 'hang', R: 'point', look: 0.18, tilt: q(1.6 * Math.sin(f * 0.3), 1) }, [46.2, DECK, 53.9], { tint });
      break;
    }
    case 'court': {
      out.push(R(T, 'wood', { seed: 3, expr: f > 1568 ? 'grin' : 'stern', facing: 1, blink: blinkAt(f, 3), L: 'point', R: 'hip', tilt: q(1.4 * Math.sin(f * 0.4), 1) }, [45.15, DECK, 53.15], { tint }));
      out.push(R(T, 'mayor', { seed: 81, expr: 'stern', facing: -1, blink: blinkAt(f, 81), L: 'hang', R: 'hip' }, [45.9, DECK, 49.4], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'squint', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'hang' }, [46.95, DECK, 49.2], { tint }));
      out.push(R(T, 'civC', { seed: 83, expr: 'stern', facing: -1, blink: blinkAt(f, 83), L: 'hang', R: 'hip' }, [47.95, DECK, 49.45], { tint }));
      break;
    }
    case 'verdict': {
      out.push(R(T, 'mayor', { seed: 81, expr: 'squint', facing: -1, blink: blinkAt(f, 81), L: 'hang', R: 'point' }, [45.9, DECK, 49.4], { tint }));
      out.push(R(T, 'banker', { seed: 82, expr: 'stern', facing: 1, blink: blinkAt(f, 82), L: 'hip', R: 'up' }, [46.95, DECK, 49.2], { tint }));
      out.push(R(T, 'civC', { seed: 83, expr: 'squint', facing: -1, blink: blinkAt(f, 83), L: 'cross', R: 'hip' }, [47.95, DECK, 49.45], { tint }));
      break;
    }
    case 'empty': {
      // he is gone: only the bowler hat and a scrap of the recipe are left
      const t = q(ramp(f, 1874, 1910), 2);
      out.push({ key: 'hat' + q(f * 0.02), draw: hatDraw, x: 45.72, y: -0.03, z: 52.90, s: 1.02, order: 6, blob: false, shadow: false, tint, roll: -7 });
      out.push({ key: 'rec' + t, draw: (p) => T.fxPaper(p), x: 45.34 + t * 0.10 + 0.05 * Math.sin(f * 0.05), y: 2.05 - t * 1.62, z: 53.42, s: 0.20, order: 6, blob: false, shadow: true, tint, roll: 5 + t * 52 + 6 * Math.sin(f * 0.05), alpha: 1 });
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
const hatDraw = (p) => {
  p.ell(300, 914, 166, 40, '#2f2a26', 9);
  p.poly([[232, 904], [240, 852], [258, 826], [342, 826], [360, 852], [368, 904]], '#3a332d', 9);
  p.band([[244, 896], [356, 896]], '#191716', 14, 4, 'round');
  p.ell(300, 830, 38, 8, '#4b423a', 0);
};
const cloudDraw = (p, k) => {
  const b = 946, g = 0.90 + 0.24 * k;
  const lobes = [
    [116, 128, 84], [206, 96, 104], [300, 74, 116], [396, 100, 100], [486, 132, 82],
    [178, 176, 92], [300, 156, 108], [422, 178, 90],
  ];
  // shaded mass + ink
  for (const [x, y, r] of lobes) p.ell(x, b - y, r * g, r * 0.90 * g, '#c6d5e1', 6);

  // lit core, nudged up so a cool rim stays along the base
  for (const [x, y, r] of lobes) p.ell(x, b - y - r * 0.14 * g, r * 0.84 * g, r * 0.70 * g, '#eef5fa', 0);

};
const fallDraw = (k) => (p) => {
  const top = 300 + 80 * (1 - k), bot = 1000;
  // body
  p.poly([[150, bot], [176, top + 60], [240, top], [300, top - 30], [366, top + 10], [430, top + 70], [456, bot]], '#cfe4ec', 9);
  // cascade streaks
  for (let i = 0; i < 6; i++) {
    const x = 190 + i * 44;
    p.band([[x, top + 30 + (i % 2) * 40], [x + 6 * Math.sin(i * 2 + k * 4), bot]], 'rgba(248,253,255,.92)', 12 + (i % 3) * 5, 0, 'round');
  }
  // crest foam
  for (let i = 0; i < 7; i++) p.ell(178 + i * 40, top + 30 - (i % 3) * 16, 26, 20, '#ffffff', 7);
  // base froth
  for (let i = 0; i < 6; i++) p.ell(168 + i * 52, bot - 26, 40, 20, '#f2fafc', 7);
};
const sprayDraw = (k) => (p) => {
  for (let i = 0; i < 8; i++) {
    const a = i * 0.79, r = 90 + 120 * k;
    p.ell(300 + Math.cos(a) * r, 800 + Math.sin(a) * r * 0.4, 150 + 45 * k, 115 + 30 * k, `rgba(238,245,247,${(0.55 - 0.36 * k).toFixed(3)})`, 0);
  }
};
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  if (S.id === 'dry' || S.id === 'reservoir') {
    for (let i = 0; i < 3; i++) {
      const t = (f * 0.0016 + i / 3) % 1;
      out.push(FX('tw' + i, (p) => T.fxLeaf(p, '#9a7a4a'), [-4 - i * 6 + t * 5, 0.25 + Math.abs(Math.sin(t * 6)) * 0.5, 14 - i * 3], 0.16, { roll: q(t * 720 + i * 40, 1), alpha: 0.75 }));
    }
  }
  if (S.id === 'nothing' && f < 812) {
    const t = q(ramp(f, 746, 812), 2);
    out.push(FX('puff' + t, (p) => { p.g.translate(150, 700); p.g.scale(1.1, 1.1); T.fxPuff(p, t); }, [10.0, 9.6, -14.0], 0.34, { alpha: 0.9 }));
  }
  if (S.id === 'cloud') {
    const k = q(ramp(f, 851, 950), 2);
    out.push(FX('cl' + k, (p) => cloudDraw(p, k), [4, 11.6, -24], 15 + k * 6, { alpha: Math.min(1, 0.25 + k * 1.5) }));
  }
  if (S.id === 'flood') {
    const k = q(ramp(f, 990, 1080), 2);
    for (let i = 0; i < 3; i++) {
      const kk = q(clamp(ramp(f, 985 + i * 14, 1075), 0, 1), 2);
      if (kk > 0) out.push(FX('sp' + kk + i, (p) => { p.g.translate(0, 150); p.g.scale(0.34, 0.34); T.fxSplash(p, kk); }, [13 + i * 4.0, -2.6 + worldAt(f).water * 8.1 + 0.15, 11.5 + (i % 2) * 1.6], 0.9, { alpha: 0.85 }));
    }
  }
  if (S.id === 'dam') {
    const k = q(smooth(ramp(f, 1194, 1236)), 2);
    const wy = -2.6 + worldAt(f).water * 8.1;

  }
  if (S.id === 'loss') {
    const wy = -2.6 + worldAt(f).water * 8.1;
    out.push(FX('hat' + q(Math.sin(f * 0.2)), hatDraw, [6.0, wy - 0.13 + 0.03 * Math.sin(f * 0.2), 26.0], 1.06, { roll: q(Math.sin(f * 0.06) * 6, 1) }));
    for (let i = 0; i < 5; i++) {
      const x = [6.7, 5.6, 7.4, 5.2, 6.2][i], z = [28.8, 27.9, 26.8, 25.4, 24.4][i];
      out.push(FX('deb' + i, (p) => T.fxPlank(p), [x, wy + 0.05, z], 0.40, { roll: q(12 + i * 47 + f * 0.1, 1), alpha: 0.95 }));
    }
  }


  return out;
};

