#!/usr/bin/env python3
"""Build one Hekayat short project from voice + script + world template.

  python build.py <slug> <voice.wav> <script.txt> <world> <light1,light2,light3> \
                  [--mood tense] [--title "..."] [--rain 0.0]

Copies the kit, times the voiceover with timing.py, and generates web/story.js
(shot list, cameras, actors, lights) for the chosen world.
"""
import argparse, json, math, os, shutil, subprocess, sys

ROOT = os.path.dirname(os.path.abspath(__file__))
KIT = os.path.join(ROOT, "kit")
PROJ = os.path.join(ROOT, "projects")
FPS = 30


def P(pos, look, fov, actors=False, name=""):
    return {"pos": pos, "look": look, "fov": fov, "actors": actors, "name": name}


# Each world: far colour, sea?, cast, scenic presets, actor presets.
WORLDS = {
    "volcano": dict(
        far="#b9a583", sea=False,
        cast=["farmer", "woman", "workA"],
        scenic=[
            P([0, 30, 118], [0, 18, -55], 48, name="cone"),
            P([-8, 37, 12], [0, 40, -58], 34, name="lava"),
            P([2, 14, 44], [0, 48, -55], 52, name="plume"),
            P([34, 5, 62], [0, 3, 20], 44, name="coast"),
        ],
        actor=[
            P([-30, 6, 50], [-8, 4, 24], 40, True, name="town"),
            P([7, 1.8, 30], [2, 1.7, 20], 32, True, name="close"),
            P([26, 3.2, 42], [6, 2.2, 22], 38, True, name="pier"),
        ],
    ),
    "desert": dict(
        far="#c9ae83", sea=False,
        cast=["wood", "mayor", "woman"],
        scenic=[
            P([0, 4, 44], [0, 2.6, -8], 44, name="street"),
            P([0, 24, 96], [0, 5, -18], 48, name="aerial"),
            P([0, 5.5, 28], [0, 44, -42], 54, name="sky"),
            P([-22, 3, 32], [-14, 3.4, 12], 38, name="palms"),
        ],
        actor=[
            P([7, 1.8, 18], [2, 1.6, 9], 32, True, name="close"),
            P([10, 2.4, 28], [3, 2, 15], 34, True, name="plaza"),
            P([-12, 2.2, 26], [-4, 2, 12], 36, True, name="alley"),
        ],
    ),
    "room": dict(
        far="#8a7a63", sea=False,
        cast=["banker", "elder", "woman"],
        scenic=[
            P([0, 6.6, 24], [0, 4.4, -8], 46, name="wide"),
            P([13, 5.4, 9], [9, 8, -16], 40, name="window"),
            P([-8, 5.5, 20], [-2, 4, -6], 44, name="wide2"),
            P([-4, 2.4, 9], [-8, 2.6, -4], 38, name="door"),
        ],
        actor=[
            P([4, 4.2, 11], [-1, 3.4, 0], 36, True, name="desk"),
            P([1, 3.2, 8.5], [0, 2.4, 2], 30, True, name="paper"),
            P([-2, 2.2, 9], [-6, 2.2, 1], 32, True, name="talk"),
        ],
    ),
    "harbour": dict(
        far="#9aa79c", sea=True,
        cast=["workB", "workA", "woman"],
        scenic=[
            P([0, 17, 96], [0, 4, -24], 48, name="wide"),
            P([-26, 9, 15], [-44, 7, -36], 40, name="ship"),
            P([0, 7, 20], [0, 1, -20], 46, name="water"),
            P([30, 6, 44], [10, 3, 6], 42, name="town"),
        ],
        actor=[
            P([3, 2.6, 30], [0, 2, 2], 42, True, name="dock"),
            P([8, 1.8, 20], [2, 1.7, 10], 32, True, name="close"),
            P([-14, 3, 26], [-6, 2.2, 12], 38, True, name="crates"),
        ],
    ),
    "street": dict(
        far="#a99a80", sea=False,
        cast=["wood", "civA", "woman"],
        scenic=[
            P([0, 4, 48], [0, 4, -18], 44, name="avenue"),
            P([0, 19, 92], [0, 6, -14], 50, name="aerial"),
            P([0, 5.5, 30], [0, 42, -30], 54, name="sky"),
            P([-8, 3, 28], [-7, 8, 10], 40, name="lamps"),
        ],
        actor=[
            P([6, 1.9, 21], [2, 1.8, 10], 32, True, name="close"),
            P([12, 2.6, 30], [4, 2, 14], 36, True, name="plaza"),
            P([-4, 2.2, 22], [-2, 2, 10], 34, True, name="walk"),
        ],
    ),
}

EXPR = ["neutral", "stern", "nervous", "grin", "smile", "shock"]
ARMS = [("hang", "hip"), ("point", "hip"), ("cross", "hip"), ("hip", "lift"), ("belly", "hip"), ("up", "hip")]


def f(x):
    return ("%.2f" % x).rstrip("0").rstrip(".")


def vec(v):
    return "[%s]" % ", ".join(f(x) for x in v)


def cast_at(px, pz, ux, uz, dist, who, fov):
    """Place up to 3 actors at a fixed distance from the camera, facing it.

    `ux,uz` is the unit vector from the camera towards the scene. Side spacing
    is derived from the lens so all three stay inside a portrait frame. The
    centre actor gets the front spot, the other two stand half a step back so
    the group reads as a small crowd instead of a line-up.
    """
    nx, nz = -uz, ux
    hfov = 2 * math.atan(math.tan(math.radians(fov) / 2) * 1080 / 1920)
    side = dist * math.tan(hfov / 2) * 0.66
    out = []
    spots = [(0.0, 0.0, 0), (-side, 0.55, 1), (side, 0.55, 2)]
    for s_off, back, i in spots:
        x = px + ux * (dist + back) + nx * s_off
        z = pz + uz * (dist + back) + nz * s_off
        out.append({"w": who[i % len(who)], "x": round(x, 2), "z": round(z, 2),
                    "seed": 11 + i * 7, "face": (i + 1) % 3})
    return out


def light_block(lights):
    """Return JS for LIGHTS built from a fixed palette, keeping only used names."""
    P = {
        "day": "az:118,el:46,sky:'#cfe0f2',ground:'#b0895a',hemi:0.95,sun:'#fff0d6',sunI:1.9,fog:'#e8d9bd',fogNear:110,fogFar:780,skyTop:'#4d88c6',skyHor:'#ecdcc0',sunDisc:'#fff6dc',sunSize:0.004,sat:1.06,waterDeep:'#3a5a52',waterShal:'#7d8f76',glint:'#f2fbff',vig:0.22,shadowExt:110",
        "golden": "az:96,el:14,sky:'#f6d8ac',ground:'#8a6a48',hemi:1.0,sun:'#ffcf8a',sunI:2.3,fog:'#f0cfa0',fogNear:80,fogFar:620,skyTop:'#6a8fc0',skyHor:'#ffd9a0',sunDisc:'#fff0c8',sunSize:0.005,sat:1.12,vig:0.24,shadowExt:100",
        "dusk": "az:6,el:7,sky:'#a094cc',ground:'#6a4c40',hemi:1.02,sun:'#ffb267',sunI:2.05,fog:'#e2a97a',fogNear:60,fogFar:620,skyTop:'#5c5c9c',skyHor:'#ffc483',sunDisc:'#fff0c8',sunSize:0.003,sat:1.14,gain:'#fff2e2',lift:'#3a2a20',vig:0.3,shadowExt:90",
        "night": "az:220,el:40,sky:'#242e44',ground:'#332b22',hemi:0.95,sun:'#7a8ab8',sunI:1.55,fog:'#1a2230',fogNear:60,fogFar:500,skyTop:'#0c1224',skyHor:'#26344c',sunDisc:'#c8d8ff',sunSize:0.0025,sat:0.98,vig:0.26,shadowExt:85",
        "moon": "az:310,el:55,sky:'#16223a',ground:'#241e26',hemi:0.98,sun:'#dfe8ff',sunI:1.85,fog:'#1c2636',fogNear:55,fogFar:460,skyTop:'#080e1c',skyHor:'#26364e',sunDisc:'#f2f6ff',sunSize:0.003,sat:0.95,vig:0.3,shadowExt:85",
        "dawn": "az:80,el:14,sky:'#3a4a5a',ground:'#332f26',hemi:1.22,sun:'#ffd8a8',sunI:2.55,fog:'#4a5a68',fogNear:60,fogFar:500,skyTop:'#1e3040',skyHor:'#6a8aa6',sunDisc:'#ffe8c8',sunSize:0.004,sat:1.02,vig:0.24,shadowExt:95",
        "storm": "az:104,el:30,sky:'#a6b4c0',ground:'#5a5446',hemi:1.0,sun:'#d6dfe8',sunI:1.4,fog:'#9aa8b4',fogNear:55,fogFar:460,skyTop:'#3e4a58',skyHor:'#9aa8b4',sat:0.88,lift:'#1d262e',vig:0.32,shadowExt:95",
        "stormdusk": "az:100,el:11,sky:'#86767a',ground:'#4f4238',hemi:1.0,sun:'#ff9a66',sunI:1.85,fog:'#947a6e',fogNear:48,fogFar:430,skyTop:'#403a4e',skyHor:'#a87a68',sat:0.94,lift:'#241a18',vig:0.34,shadowExt:85",
        "fire": "az:100,el:42,sky:'#6a5a52',ground:'#4a3a30',hemi:0.95,sun:'#ffb070',sunI:1.7,fog:'#7a5a44',fogNear:55,fogFar:420,skyTop:'#4a3020',skyHor:'#8a6040',sat:1.06,gain:'#fff0e2',vig:0.26,shadowExt:80",
    }
    lines = ["export const LIGHTS = {"]
    for name in lights:
        lines.append("  %s: { %s }," % (name, P[name]))
    lines.append("};")
    return "\n".join(lines)


def build(slug, voice, script, world, lights, mood="tense", title="", rain=0.0):
    spec = WORLDS[world]
    dest = os.path.join(PROJ, slug)
    if os.path.exists(dest):
        shutil.rmtree(dest)
    os.makedirs(os.path.join(dest, "web"))
    os.makedirs(os.path.join(dest, "work"))

    for name in ("index.html",):
        shutil.copy2(os.path.join(KIT, name), os.path.join(dest, "web", name))
    for name in ("main.js", "toon.js", "toon3d.js", "paint.js"):
        shutil.copy2(os.path.join(KIT, name), os.path.join(dest, "web", name))
    shutil.copytree(os.path.join(KIT, "lib"), os.path.join(dest, "web", "lib"))
    for name in ("render.mjs", "audio.py", "mix.py", "timing.py", "package.json", "package-lock.json"):
        shutil.copy2(os.path.join(KIT, name), os.path.join(dest, name))
    shutil.copy2(voice, os.path.join(dest, "voice.wav"))

    with open(os.path.join(dest, "work", "meta.json"), "w", encoding="utf-8") as fh:
        json.dump({"slug": slug, "title": title, "world": world, "mood": mood,
                   "lights": lights, "rain": rain}, fh, ensure_ascii=False, indent=1)

    # time the voiceover against the script
    r = subprocess.run([sys.executable, "timing.py", "voice.wav", os.path.abspath(script),
                        "--out", "work"], cwd=dest, capture_output=True, text=True,
                       encoding="utf-8", errors="replace")
    print(r.stdout[-1500:])
    if r.returncode:
        print(r.stderr[-2000:])
        raise SystemExit("timing.py failed")

    with open(os.path.join(dest, "work", "phrases.json"), encoding="utf-8") as fh:
        info = json.load(fh)
    phrases = info["phrases"]
    total = int(round(info["duration"] * FPS))
    n = len(phrases)

    # ---- shot list: one shot per phrase, alternating scenic / actor ----
    starts = [0] + [int(round(p["s"] * FPS)) for p in phrases[1:]]
    shots = []
    for i in range(n):
        a = max(0, min(total - 1, starts[i]))
        b = (max(a, starts[i + 1] - 1) if i + 1 < n else total - 1)
        b = max(a + 1, b)
        t = (a + b) / 2 / max(1, total)
        li = 0 if t < 0.32 else (1 if t < 0.68 else 2)
        if i == 0:
            pre = spec["scenic"][0]
        elif i % 2 == 0:
            pre = spec["actor"][(i // 2 - 1) % len(spec["actor"])]
        else:
            pre = spec["scenic"][(i // 2) % len(spec["scenic"])]
        shots.append({"a": a, "b": b, "light": lights[li], "preset": pre,
                      "rain": rain if lights[li] in ("storm", "stormdusk") else 0.0})
    shots[-1]["b"] = total - 1

    # ---- camera variety: orbit the look target / change height & distance ----
    ORBITS = [(0, 0.00, 1.00), (11, 0.45, 0.94), (-12, -0.20, 1.06),
              (17, 0.70, 0.91), (-16, 0.25, 1.04), (7, -0.40, 1.08)]
    oscale = 0.35 if world == "room" else 1.0
    def orbit(preset, i):
        if i == 0 or preset["name"] in ("aerial", "wide"):
            return preset
        px, py, pz = preset["pos"]
        lx, ly, lz = preset["look"]
        ang, dy, ds = ORBITS[i % len(ORBITS)]
        ang *= oscale; dy *= oscale
        a = math.radians(ang)
        dx, dz = px - lx, pz - lz
        ox = dx * math.cos(a) - dz * math.sin(a)
        oz = dx * math.sin(a) + dz * math.cos(a)
        pos = [lx + ox * ds, ly + (py - ly) * ds + dy, lz + oz * ds]
        return {"pos": pos, "look": [lx, ly, lz], "fov": preset["fov"],
                "actors": preset["actors"], "name": preset["name"]}
    for i, sh in enumerate(shots):
        sh["preset"] = orbit(sh["preset"], i)
        pr = sh["preset"]
        if not pr["actors"]:
            sh["cast"] = []
            continue
        # ground-level framing for 3D actors: drop the camera to eye level and
        # aim it at the cast so the characters own the frame.
        px, py, pz = pr["pos"]
        lx, ly, lz = pr["look"]
        dx, dz = lx - px, lz - pz
        L = math.hypot(dx, dz) or 1.0
        ux, uz = dx / L, dz / L
        dist = min(8.8, max(4.2, L * 0.75))
        cast = cast_at(px, pz, ux, uz, dist, spec["cast"], pr["fov"])
        cx = sum(c["x"] for c in cast) / len(cast)
        cz = sum(c["z"] for c in cast) / len(cast)
        sh["cast"] = cast
        sh["preset"] = {"pos": [px, min(4.4, max(2.3, py)), pz],
                        "look": [cx, 1.35, cz], "fov": pr["fov"],
                        "actors": True, "name": pr["name"]}

    # ---- cameras: 3 keyframes, slow push-in ----
    cams = []
    for i, sh in enumerate(shots):
        pr = sh["preset"]
        p0, l0 = pr["pos"], pr["look"]
        d = [l0[k] - p0[k] for k in range(3)]
        keys = []
        span = max(1, sh["b"] - sh["a"])
        for frac, push, fv in ((0.0, 0.0, 0.0), (0.5, 0.055, 1.5), (1.0, 0.11, 3.0)):
            pos = [p0[k] + d[k] * push for k in range(3)]
            # a touch of lateral drift so the frame is never static
            pos[0] += (0.35 if i % 2 else -0.35) * frac
            keys.append({"f": sh["a"] + int(round(span * frac)),
                         "pos": [round(x, 2) for x in pos], "look": l0,
                         "fov": round(pr["fov"] - fv, 1)})
        cams.append({"id": "q%d" % i, "keys": keys})
    for i, c in enumerate(cams):
        shots[i]["id"] = c["id"]

    # ---- write story.js ----
    L = []
    L.append("// Generated by series/build.py -- do not edit by hand.")
    L.append("export const FPS = 30, TOTAL = %d, DECK = 0;" % total)
    L.append("export const WORLD = { type: %r, sea: %s, far: %r };" %
             (world, "true" if spec["sea"] else "false", spec["far"]))
    L.append("")
    L.append("export const SHOTS = [")
    for sh in shots:
        cast = ", ".join("{w:%r,x:%s,z:%s,seed:%d}" % (c["w"], f(c["x"]), f(c["z"]), c["seed"]) for c in sh["cast"])
        L.append("  { id: %r, a: %d, b: %d, light: %r, rain: %s, cast: [%s] }," %
                 (sh["id"], sh["a"], sh["b"], sh["light"], f(sh["rain"]), cast))
    L.append("];")
    L.append("export const shotAt = (f) => SHOTS.find((s) => f >= s.a && f <= s.b) || SHOTS[SHOTS.length - 1];")
    L.append("")
    L.append("const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));")
    L.append("export const smooth = (t) => { t = clamp(t); return t * t * t * (t * (t * 6 - 15) + 10); };")
    L.append("const lerp = (a, b, t) => a + (b - a) * t;")
    L.append("const lerp3 = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));")
    L.append("")
    L.append(light_block(lights))
    L.append("export const lightFor = (S) => ({ ...LIGHTS[S.light] });")
    L.append("")
    L.append("const CAMS = {")
    for c in cams:
        L.append("  %s: [" % c["id"])
        for k in c["keys"]:
            L.append("    { f: %d, pos: %s, look: %s, fov: %s }," %
                     (k["f"], vec(k["pos"]), vec(k["look"]), f(k["fov"])))
        L.append("  ],")
    L.append("};")
    L.append("")
    L.append("export const camAt = (f) => {")
    L.append("  const S = shotAt(f), K = CAMS[S.id];")
    L.append("  let c;")
    L.append("  if (f <= K[0].f) c = { ...K[0] };")
    L.append("  else if (f >= K[K.length - 1].f) c = { ...K[K.length - 1] };")
    L.append("  else for (let i = 0; i < K.length - 1; i++) if (f >= K[i].f && f <= K[i + 1].f) {")
    L.append("    const t = smooth((f - K[i].f) / (K[i + 1].f - K[i].f)), a = K[i], b = K[i + 1];")
    L.append("    c = { pos: lerp3(a.pos, b.pos, t), look: lerp3(a.look, b.look, t), fov: lerp(a.fov, b.fov, t), roll: 0 };")
    L.append("  }")
    L.append("  c.flash = 0; c.shadowAt = c.look; return c;")
    L.append("};")
    L.append("")
    L.append("const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);")
    L.append("export const dofAt = (f) => {")
    L.append("  const C = camAt(f), d = dist(C.pos, C.look);")
    L.append("  return { focus: d, cinf: Math.max(9, Math.min(90, d * 1.45)), near: 1.1 };")
    L.append("};")
    L.append("")
    L.append("const blinkAt = (f, seed) => { const per = 38 + (seed * 17) % 31, ph = (f + seed * 13) % per; return ph < 2 ? 0.5 : ph < 4 ? 1 : 0; };")
    L.append("const q = (x, n = 2) => Math.round(x * 10 ** n) / 10 ** n;")
    L.append("const EXPR = %s;" % json.dumps(EXPR))
    L.append("const ARMS = %s;" % json.dumps(ARMS))
    L.append("export const actorsAt = (f, T) => {")
    L.append("  const S = shotAt(f), out = [];")
    L.append("  const si = SHOTS.indexOf(S);")
    L.append("  for (const [i, a] of (S.cast || []).entries()) {")
    L.append("    const ex = EXPR[(a.seed + si) % EXPR.length];")
    L.append("    const arm = ARMS[(a.seed + si) % ARMS.length];")
    L.append("    out.push({ who: a.w, seed: a.seed, expr: ex, arms: [arm[0], arm[1]],")
    L.append("      x: a.x, y: 0, z: a.z, s: i === 0 ? 1.04 : 0.98,")
    L.append("      look: 0.18 * Math.sin(f * 0.018 + i * 1.7),")
    L.append("      bob: q(0.012 * Math.sin(f * 0.35 + i), 3),")
    L.append("      tilt: q(0.8 * Math.sin(f * 0.05 + i), 2) });")
    L.append("  }")
    L.append("  return out;")
    L.append("};")
    L.append("")
    L.append("export const worldAt = (f) => {")
    L.append("  const S = shotAt(f);")
    L.append("  return { rain: S.rain || 0, surge: 0,")
    L.append("    smoke: WORLD.type === 'volcano' ? 0.85 : 0,")
    L.append("    erupt: WORLD.type === 'volcano' ? 0.6 + 0.4 * Math.sin(f * 0.021) : 0 };")
    L.append("};")
    L.append("")
    L.append("export const fxAt = () => [];")
    L.append("")

    with open(os.path.join(dest, "web", "story.js"), "w", encoding="utf-8", newline="\n") as fh:
        fh.write("\n".join(L))

    print("built", dest)
    print("total frames", total, "shots", n)
    return dest


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("voice")
    ap.add_argument("script")
    ap.add_argument("world", choices=sorted(WORLDS))
    ap.add_argument("lights")
    ap.add_argument("--mood", default="tense")
    ap.add_argument("--title", default="")
    ap.add_argument("--rain", type=float, default=0.0)
    a = ap.parse_args()
    build(a.slug, a.voice, a.script, a.world, [x.strip() for x in a.lights.split(",")],
          a.mood, a.title, a.rain)
