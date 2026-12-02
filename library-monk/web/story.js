// Shot plan for "The Library That Ate Its Books" — timed to voice.wav (40.53 s, 30 fps).
// Phrase times (s): 0.00-2.57 "A monk found his manuscripts breathing." | 3.38-5.53 "The ink on every page rose at midnight," | 5.92-7.18 "swarmed the rafters," | 7.50-10.91 "and flew out the clerestory windows like moths made of prayer." | 11.88-13.84 "Brother Anselm watched the first night." | 14.56-15.00 "The second," | 15.39-15.88 "he followed." | 16.77-21.41 "The swarm led him to a hollow oak three miles deep in the forbidden forest," | 21.98-24.89 "where ten thousand stolen pages nested in the bark," | 25.31-27.14 "pulsing with the words they'd swallowed." | 28.02-29.90 "The abbot called it demon work." | 30.49-31.37 "He burned the oak." | 32.18-35.91 "The ashes spelled out the psalms the monastery had forgotten it knew." | 36.75-38.04 "The books weren't being eaten." | 38.73-40.01 "They were migrating home."
export const FPS = 30, TOTAL = 1216, DECK = 6;
export const SHOTS = [
  { id: 'hook', a: 0, b: 77, light: 'night' },
  { id: 'exodus', a: 78, b: 327, light: 'night' },
  { id: 'watch', a: 328, b: 415, light: 'night' },
  { id: 'follow', a: 416, b: 476, light: 'night' },
  { id: 'journey', a: 477, b: 746, light: 'moon' },
  { id: 'pulsing', a: 747, b: 814, light: 'moon' },
  { id: 'burn', a: 815, b: 941, light: 'fire' },
  { id: 'payoff', a: 942, b: 1215, light: 'dawn' },
];
export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];

const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };
const lerp = (a, b, t) => a + (b - a) * t;
const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const ramp = (f, a, b) => clamp((f - a) / (b - a));

// ---------- lights ----------
export const LIGHTS = {
  night: { az: 220, el: 35, sky: '#0d0f1a', ground: '#1a1612', hemi: 0.3, sun: '#2a2a4a', sunI: 0.5, fog: '#0a0c14', fogNear: 20, fogFar: 200,
    skyTop: '#050712', skyHor: '#121528', sat: 0.8, waterDeep: '#08121a', waterShal: '#12202a', glint: '#3a4a6a', vig: 0.4, shadowExt: 12 },
  moon: { az: 310, el: 55, sky: '#0a1220', ground: '#141018', hemi: 0.8, sun: '#e8e4d8', sunI: 1.8, fog: '#1a2230', fogNear: 30, fogFar: 300,
    skyTop: '#050814', skyHor: '#1a2a40', sat: 0.9, waterDeep: '#0a1828', waterShal: '#183040', glint: '#c8c0a8', vig: 0.35, shadowExt: 15 },
  fire: { az: 100, el: 40, sky: '#2a1a0a', ground: '#2a1810', hemi: 1.2, sun: '#ff6622', sunI: 4.5, fog: '#3a2010', fogNear: 15, fogFar: 150,
    skyTop: '#3a1808', skyHor: '#4a2810', sat: 1.3, gain: '#ffcc88', waterDeep: '#3a1008', waterShal: '#6a3010', glint: '#ffaa44', vig: 0.3, shadowExt: 10 },
  dawn: { az: 80, el: 12, sky: '#2a3a4a', ground: '#2a2822', hemi: 1.2, sun: '#ffd8a8', sunI: 2.5, fog: '#3a4a5a', fogNear: 40, fogFar: 400,
    skyTop: '#1a2a3a', skyHor: '#5a7a9a', sat: 1.0, waterDeep: '#1a2a3a', waterShal: '#3a5a7a', glint: '#ffe8c8', vig: 0.25, shadowExt: 18 },
};
export const lightFor = (S, f) => {
  const L = { ...LIGHTS[S.light] };
  if (S.id === 'hook') L.shadowExt = lerp(8, 30, smooth(ramp(f, 10, 60)));
  if (S.id === 'exodus') L.shadowExt = lerp(30, 15, smooth(ramp(f, 78, 200)));
  if (S.id === 'journey') L.shadowExt = lerp(25, 35, smooth(ramp(f, 477, 650)));
  if (S.id === 'burn') { L.shadowExt = lerp(15, 30, smooth(ramp(f, 815, 880))); L.sunI = lerp(3.5, 5.0, smooth(ramp(f, 815, 880))); }
  if (S.id === 'payoff') L.shadowExt = lerp(30, 40, smooth(ramp(f, 942, 1050)));
  return L;
};

// ---------- cameras ----------
const SOL = [-8, DECK, 0]; // monk's desk position
const CAMS = {
  hook: [
    { f: 0, pos: [-3.5, 7.4, 2.6], look: [-8, 7.1, 0], fov: 30 },
    { f: 30, pos: [-3.8, 7.3, 2.4], look: [-8, 7.05, 0], fov: 28 },
    { f: 77, pos: [-4.0, 7.2, 2.2], look: [-8, 7.0, 0], fov: 27 },
  ],
  exodus: [
    { f: 78, pos: [-18, 9, 4], look: [-10, 7.5, 0], fov: 42 },
    { f: 150, pos: [-20, 10, 3], look: [-12, 8, -1], fov: 40 },
    { f: 225, pos: [-14, 8.5, 2.5], look: [-8, 7.5, 0.5], fov: 35 },
    { f: 327, pos: [-10, 7.8, 1.5], look: [-8, 7.2, 0], fov: 30 },
  ],
  watch: [
    { f: 328, pos: [-3.8, 7.3, 2.3], look: [-8, 7.05, 0], fov: 29 },
    { f: 415, pos: [-4.2, 7.2, 2.0], look: [-8, 6.95, 0], fov: 27 },
  ],
  follow: [
    { f: 416, pos: [-3.5, 7.3, 2.8], look: [-8, 7.0, 0.3], fov: 38 },
    { f: 476, pos: [-3.2, 7.2, 2.5], look: [-7.6, 6.9, 0.2], fov: 36 },
  ],
  journey: [
    { f: 477, pos: [-12, 7.8, 3.5], look: [-20, 7, 0], fov: 42 },
    { f: 550, pos: [-24, 8.2, 4.5], look: [-32, 6.8, 0], fov: 46 },
    { f: 620, pos: [-40, 8.8, 5], look: [-50, 6.6, 0], fov: 46 },
    { f: 700, pos: [-56, 9.5, 4.5], look: [-66, 6.6, 0], fov: 42 },
    { f: 746, pos: [-64, 7.6, 3.2], look: [-70, 6.5, 0], fov: 34 },
  ],
  pulsing: [
    { f: 747, pos: [-64, 7.6, 3.2], look: [-73, 6.8, 0], fov: 34 },
    { f: 814, pos: [-65, 7.2, 2.6], look: [-73, 6.6, 0], fov: 30 },
  ],
  burn: [
    { f: 815, pos: [-63.5, 7.8, 3.5], look: [-73, 6.9, 0], fov: 36 },
    { f: 880, pos: [-64, 7.4, 3.0], look: [-73, 6.8, 0], fov: 32 },
    { f: 941, pos: [-64.5, 7.0, 2.5], look: [-73, 6.7, 0], fov: 30 },
  ],
  payoff: [
    { f: 942, pos: [-64, 7.4, 3.0], look: [-73, 6.6, 0], fov: 34 },
    { f: 1050, pos: [-64.5, 7.0, 2.4], look: [-73, 6.5, 0], fov: 30 },
    { f: 1215, pos: [-65, 6.6, 1.8], look: [-73, 6.4, 0], fov: 26, roll: 2 },
  ],
};
const KICKS = [{ f: 327, a: 0.04 }, { f: 476, a: 0.03 }, { f: 880, a: 0.05 }, { f: 1141, a: 0.04 }];
export const camAt = (f) => {
  const S = shotAt(f), K = CAMS[S.id];
  let c;
  if (f <= K[0].f) c = { ...K[0] };
  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };
  else for (let i = 0; i < K.length - 1; i++) if (f >= K[i].f && f <= K[i + 1].f) {
    const t = smooth((f - K[i].f) / (K[i + 1].f - K[i].f)), a = K[i], b = K[i + 1];
    c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: lerp(a.roll || 0, b.roll || 0, t) };
  }
  for (const k of KICKS) { const d = f - k.f; if (d >= 0 && d < 7) { const s = (d % 2 ? -1 : 1) * k.a * (1 - d / 7); c.look = [c.look[0], c.look[1] + s * 3, c.look[2] + s * 2]; c.roll = (c.roll || 0) + s * 15; } }
  // white flash at transition to journey
  c.flash = f >= 476 && f < 482 ? (1 - (f - 476) / 6) * 0.8 : f >= 814 && f < 817 ? 0.4 * (1 - (f - 814) / 3) : 0;
  if (S.id === 'journey' && f < 550) c.shadowAt = [-30, 6, 0];
  if (S.id === 'burn') c.shadowAt = [-72, 6, 0];
  if (S.id === 'payoff') c.shadowAt = [-72, 5.5, 0];
  return c;
};

// ---------- lens ----------
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
export const dofAt = (f) => {
  const S = shotAt(f), C = camAt(f), eye = [SOL[0], 7.0, 0];
  switch (S.id) {
    case 'hook': return { focus: dist(C.pos, eye), cinf: lerp(12, 0, smooth(ramp(f, 10, 50))) };
    case 'exodus': { const t = smooth(ramp(f, 78, 200)); return { focus: lerp(dist(C.pos, [-10,7.5,0]), dist(C.pos, [-8,7,0]), t), cinf: lerp(8, 14, t), near: 1 }; }
    case 'watch': return { focus: dist(C.pos, eye), cinf: 10 };
    case 'follow': return { focus: dist(C.pos, [-7.5,6.8,0]), cinf: 8 };
    case 'journey': return { focus: dist(C.pos, [-60,6.5,0]), cinf: lerp(6, 12, smooth(ramp(f, 477, 650))) };
    case 'pulsing': return { focus: dist(C.pos, [-72,6.3,0]), cinf: 16 };
    case 'burn': return { focus: dist(C.pos, [-72,6.3,0]), cinf: lerp(10, 6, smooth(ramp(f, 815, 900))) };
    case 'payoff': return { focus: dist(C.pos, [-72,5.5,0]), cinf: lerp(14, 20, smooth(ramp(f, 942, 1150))) };
  }
  return { focus: 10, cinf: 0 };
};

// ---------- world state ----------
export const worldAt = (f) => {
  const S = shotAt(f);
  const W = {
    // scriptorium elements
    inkSwarm: f >= 78 && f <= 327 ? smooth(ramp(f, 78, 200)) : f > 327 ? 1 : 0,
    inkMoths: f >= 225 && f <= 327 ? smooth(ramp(f, 225, 327)) : f > 327 ? 1 : 0,
    // forest journey
    journeyProgress: f >= 477 && f <= 746 ? smooth(ramp(f, 477, 746)) : f > 746 ? 1 : 0,
    // oak
    pagesInBark: f >= 747 ? 1 : 0,
    pagesPulse: f >= 747 ? (Math.sin(f * 0.3) * 0.5 + 0.5) : 0,
    // burning
    fireProgress: f >= 815 && f <= 941 ? smooth(ramp(f, 815, 941)) : f > 941 ? 1 : 0,
    oakBurn: f >= 815 && f <= 941 ? smooth(ramp(f, 815, 941)) : f > 941 ? 1 : 0,
    // ash rewriting
    ashProgress: f >= 942 && f <= 1215 ? smooth(ramp(f, 942, 1215)) : f > 1215 ? 1 : 0,
    ashText: f >= 1100 ? 1 : 0,
    finalWord: f >= 1141 ? 1 : 0,
  };
  return W;
};

// ---------- actors (2D cards) ----------
const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };
const R = (T, who, o, pos, extra = {}) => ({ key: who + JSON.stringify(o), draw: (p) => T.romanFront(p, who, o), x: pos[0], y: pos[1], z: pos[2], ...extra });
const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;

export const actorsAt = (f, T) => {
  const S = shotAt(f), W_ = worldAt(f), out = [];
  const nightTint = S.light === 'night' || S.light === 'moon' ? '#e8e4d8' : S.light === 'fire' ? '#ffcc88' : '#ffeedd';
  const hero = (o, pos = SOL, extra = {}) => out.push(R(T, 'monk', { L: 'hang', expr: 'stern', seed: 3, blink: blinkAt(f, 3), ...o }, pos, { tint: nightTint, ...extra }));
  const novice = (o, pos, extra = {}) => out.push(R(T, 'monk', { L: 'hang', expr: 'nervous', seed: 11, blink: blinkAt(f, 11), ...o }, pos, { tint: nightTint, ...extra }));
  const abbot = (o, pos, extra = {}) => out.push(R(T, 'monk', { L: 'cross', expr: 'stern', seed: 21, blink: blinkAt(f, 21), ...o }, pos, { tint: nightTint, ...extra }));

  switch (S.id) {
    case 'hook': {
      // Anselm at desk, quill frozen, ink lifting
      const inkLift = smooth(ramp(f, 10, 60));
      hero({ expr: 'squint', look: 0.3, headTilt: q(inkLift * 2, 1) });
      break;
    }
    case 'exodus': {
      // Wide scriptorium - Anselm watching, ink swarming
      const swarm = smooth(ramp(f, 78, 200));
      hero({ expr: 'stern', look: swarm > 0.5 ? 0.5 : 0.2, headTilt: q(swarm * 3, 1) }, SOL);
      // Other monks in background reacting
      out.push(R(T, 'monk', { seed: 31, expr: 'shock', L: 'temple', R: 'temple', facing: 1, blink: blinkAt(f, 31) }, [-14, DECK, -2], { tint: nightTint }));
      out.push(R(T, 'monk', { seed: 32, expr: 'shock', L: 'cross', R: 'hang', facing: -1, blink: blinkAt(f, 32) }, [-16, DECK, 2], { tint: nightTint }));
      break;
    }
    case 'watch': {
      // Anselm watching first night
      hero({ expr: 'stern', look: 0.4, headTilt: q(-2, 1) });
      break;
    }
    case 'follow': {
      // Two shot: Anselm and novice, Anselm grabs lantern
      const lanternLift = smooth(ramp(f, 420, 470));
      hero({ expr: 'stern', look: 0.6, L: lanternLift > 0.1 ? 'lift' : 'hang', headTilt: q(3, 1) }, SOL);
      novice({ look: -0.5, headTilt: q(-5, 1) }, [-9.5, DECK, 0.8]);
      break;
    }
    case 'journey': {
      // Anselm walking west through forest following the swarm toward the oak
      const walkPhase = (f * 0.8) % (Math.PI * 2);
      const bob = Math.sin(walkPhase) * 0.03;
      const prog = W_.journeyProgress;
      const walkX = -27 - prog * 45; // door (x=-27) -> oak (x=-72)
      hero({ expr: 'stern', look: 0.5, bob, L: 'reach', R: 'hang' }, [walkX, DECK, 0]);
      break;
    }
    case 'pulsing': {
      // Close-up at oak - Anselm examining pages in bark, standing clear of the trunk
      hero({ expr: 'squint', look: 0.3, headTilt: q(-8, 1) }, [-67.8, DECK, 0.8]);
      break;
    }
    case 'burn': {
      // Abbot burning oak, Anselm watching - both offset to the sides so the fire stays visible
      const firePhase = (f - 815) * 0.15;
      abbot({ expr: 'stern', look: 0, headTilt: q(Math.sin(firePhase) * 3, 1) }, [-70, DECK, 2.4]);
      hero({ expr: 'shock', look: -0.4, headTilt: q(5, 1) }, [-69.5, DECK, -2.4]);
      break;
    }
    case 'payoff': {
      // Final: ash rewriting, Anselm realizing at the oak base
      const realization = smooth(ramp(f, 1100, 1215));
      hero({ expr: realization > 0.5 ? 'stern' : 'shock', look: 0, headTilt: q(realization * -3, 1) }, [-68, DECK, 0]);
      break;
    }
  }
  return out;
};

// ---------- 2D effects ----------
const FX = (key, draw, pos, s, extra = {}) => ({ key, draw, x: pos[0], y: pos[1], z: pos[2], s, blob: false, shadow: false, order: 5, ...extra });
export const fxAt = (f, T) => {
  const S = shotAt(f), out = [];
  const W = worldAt(f);

  // Ink swarm in scriptorium
  if (S.id === 'exodus') {
    const swarm = W.inkSwarm;
    for (let i = 0; i < 30; i++) {
      const t = ((f - 78) * 0.015 + i / 30) % 1;
      const cols = ['#1a1a2a', '#2a2a4a', '#3a3a6a'];
      const x = -20 + t * 25 + Math.sin(i * 1.7) * 1.5;
      const y = DECK + 3 + Math.sin(t * 8 + i) * 1.2 + (1 - t) * 4;
      const z = -3 + i * 0.2;
      const scl = 0.08 + (1 - t) * 0.12;
      out.push(FX('ink' + i, (p) => { p.g.translate(300, 500); T.fxInkMote(p, cols[i % 3], t); }, [x, y, z], scl, { roll: q(t * 12 + i, 1) }));
    }
  }

  // Ink moths flying out windows
  if (S.id === 'exodus' && f >= 225) {
    const moths = W.inkMoths;
    for (let i = 0; i < 20; i++) {
      const t = ((f - 225) * 0.02 + i / 20) % 1;
      const x = -12 + t * 8 + Math.sin(i * 2.3) * 0.8;
      const y = DECK + 4.5 - t * 3 + Math.sin(t * 10 + i) * 0.3;
      const z = -0.5 + i * 0.15;
      out.push(FX('moth' + i, (p) => { p.g.translate(300, 500); T.fxInkMoth(p, t); }, [x, y, z], 0.12, { roll: q(t * 15 + i, 1) }));
    }
  }

  // Forest journey - dust motes, fireflies
  if (S.id === 'journey') {
    const prog = W.journeyProgress;
    for (let i = 0; i < 15; i++) {
      const t = ((f - 477) * 0.01 + i / 15) % 1;
      const x = -10 - prog * 70 + t * 10 + Math.sin(i * 2.1) * 2;
      const y = DECK + 1 + Math.sin(t * 6 + i) * 1.5;
      const z = -4 + i * 0.6;
      out.push(FX('dust' + i, (p) => T.fxDust(p, t, '#3a3a4a'), [x, y, z], 0.06 + t * 0.04, { tint: '#4a4a5a' }));
    }
    // Fireflies
    for (let i = 0; i < 8; i++) {
      const t = ((f - 477) * 0.018 + i / 8) % 1;
      const x = -20 - prog * 60 + Math.sin(i * 3.7 + f * 0.05) * 3;
      const y = DECK + 2.5 + Math.sin(t * 8 + i * 1.3) * 1;
      const z = -3 + i * 0.5;
      out.push(FX('fly' + i, (p) => T.fxFirefly(p, t), [x, y, z], 0.08, { tint: '#ffe8a8' }));
    }
  }

  // Pages pulsing in oak bark (billboards floating just in front of the trunk face at x=-69)
  if (S.id === 'pulsing' || (S.id === 'journey' && f >= 700)) {
    const pulse = W.pagesPulse;
    for (let i = 0; i < 25; i++) {
      const t = (f * 0.2 + i * 0.4) % 1;
      const x = -72.7 + Math.sin(i * 1.3) * 0.15;
      const y = DECK + 0.6 + Math.cos(i * 0.9) * 1.4;
      const z = 0.3 + Math.sin(i * 0.7) * 0.7;
      const scl = 0.55 + pulse * 0.2;
      out.push(FX('page' + i, (p) => { p.g.translate(300, 500); T.fxPagePulse(p, t, pulse); }, [x, y, z], scl, { tint: '#ffe8a8'}));
    }
  }

  // Fire and embers at oak
  if (S.id === 'burn') {
    const fire = W.fireProgress;
    // main flame tongues at the trunk face
    for (let i = 0; i < 6; i++) {
      const t = ((f - 815) * 0.09 + i / 6) % 1;
      const x = -72.6 + Math.sin(i * 2.1) * (0.4 + fire * 0.5);
      const y = DECK + 0.6 + fire * 1.2 + Math.sin(t * 12 + i) * 0.2;
      const z = Math.cos(i * 1.7) * (0.4 + fire * 0.5);
      const scl = 1.2 + fire * 0.9;
      out.push(FX('flame' + i, (p) => { p.g.translate(300, 500); T.fxFlame(p, t, fire); }, [x, y, z], scl, { tint: '#ffcc88'}));
    }
    // embers rising
    for (let i = 0; i < 24; i++) {
      const t = ((f - 815) * 0.05 + i / 24) % 1;
      const x = -72.5 + Math.sin(i * 2.1) * (0.5 + fire * 1.2);
      const y = DECK + 1.5 + fire * 2 - t * 4 + Math.sin(t * 12 + i) * 0.4;
      const z = Math.cos(i * 1.7) * (0.5 + fire * 1.2);
      const scl = 0.35 + fire * 0.25;
      out.push(FX('ember' + i, (p) => { p.g.translate(300, 500); T.fxEmber(p, t, fire); }, [x, y, z], scl, { tint: '#ff6622'}));
    }
    // smoke rising
    for (let i = 0; i < 12; i++) {
      const t = ((f - 815) * 0.015 + i / 12) % 1;
      const x = -72.3 + Math.sin(i * 1.9) * 1.5;
      const y = DECK + 3 + t * 5;
      const z = Math.cos(i * 1.5) * 1.5;
      out.push(FX('smoke' + i, (p) => { p.g.translate(300, 500); T.fxSmoke(p, t); }, [x, y, z], 1.5 + t * 1.5, { tint: '#2a1a10'}));
    }
  }

  // Ash rewriting psalms at the oak base
  if (S.id === 'payoff') {
    const ash = W.ashProgress;
    const textVisible = W.ashText;
    const final = W.finalWord;
    // Ash particles forming a floating line of letters in front of the trunk
    for (let i = 0; i < 40; i++) {
      const t = (f * 0.02 + i * 0.3) % 1;
      const x = -72.6;
      const y = DECK + 1.4 + Math.floor(i / 8) * 0.34;
      const z = (i % 8 - 3.5) * 0.42;
      const scl = 0.5 + ash * 0.2;
      out.push(FX('ash' + i, (p) => { p.g.translate(300, 500); T.fxAshLetter(p, t, ash, textVisible, final, i); }, [x, y, z], scl, { tint: '#ccccaa'}));
    }
    // Gentle dust motes in dawn light
    for (let i = 0; i < 10; i++) {
      const t = ((f - 942) * 0.008 + i / 10) % 1;
      const x = -71.5 + Math.sin(i * 2.3) * 1.2;
      const y = DECK + 1 + Math.sin(t * 4 + i) * 0.8;
      const z = -1 + i * 0.3;
      out.push(FX('dawnDust' + i, (p) => { p.g.translate(300, 500); T.fxDust(p, t, '#ffe8c8'); }, [x, y, z], 0.05, { tint: '#ffe8c8'}));
    }
  }

  return out;
};