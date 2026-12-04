#!/usr/bin/env python3
"""Gemini TTS (Google AI Studio) for the 'Hekayat' shorts.

Usage:
  python tts_gemini.py --list
  python tts_gemini.py --sample plan/scripts/01_volcano_heimaey.txt --voices Kore,Puck,Charon
  python tts_gemini.py plan/scripts/01_volcano_heimaey.txt out.wav --voice Kore [--style "..."]
  python tts_gemini.py plan/scripts/01_volcano_heimaey.txt out.wav --voice Kore --chunk 900

Key: GOOGLE_API_KEY env var, or --key-file (default: google.key next to this file).
Writes 48 kHz mono WAV. No dependencies beyond ffmpeg.
"""
import argparse, base64, json, os, subprocess, sys, time, urllib.error, urllib.request

HOST = "https://generativelanguage.googleapis.com/v1beta/models"
MODEL = "gemini-2.5-flash-preview-tts"
VOICES = ["Zephyr", "Puck", "Charon", "Kore", "Fenrir", "Leda", "Orus", "Aoede",
          "Callirrhoe", "Autonoe", "Enceladus", "Iapetus", "Umbriel", "Algieba",
          "Despina", "Erinome", "Algenib", "Rasalgethi", "Laomedeia", "Achernar",
          "Alnilam", "Schedar", "Gacrux", "Pulcherrima", "Achird", "Zubenelgenubi",
          "Vindemiatrix", "Sadachbia", "Sadaltager", "Sulafat"]
DEFAULT_STYLE = ("أنت راوٍ عربي فصيح. اقرأ النص التالي بسرعة واضحة ومشوّقة، "
                 "دون تمطيط، مع توقفات قصيرة جداً عند النقاط، وبنبرة تجعل "
                 "المستمع ينتظر النهاية. التزم بالنص حرفياً ولا تضف أي كلام.")


def key(a):
    k = os.environ.get("GOOGLE_API_KEY", "").strip()
    if k:
        return k
    p = a.key_file
    if p and os.path.exists(p):
        with open(p, encoding="utf-8-sig") as f:
            return f.read().strip()
    sys.exit("no key: set GOOGLE_API_KEY or write it to %s" % (a.key_file or "google.key"))


def call(k, prompt, voice, model=MODEL, tries=4):
    body = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}},
        },
    }
    data = json.dumps(body).encode("utf-8")
    url = "%s/%s:generateContent?key=%s" % (HOST, model, k)
    for i in range(tries):
        req = urllib.request.Request(url, data=data, method="POST")
        req.add_header("Content-Type", "application/json")
        try:
            with urllib.request.urlopen(req, timeout=300) as r:
                return json.loads(r.read())
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", "replace")[:500]
            if e.code in (429, 500, 502, 503) and i < tries - 1:
                time.sleep(3 * (2 ** i))
                continue
            sys.exit("HTTP %s: %s" % (e.code, detail))
        except urllib.error.URLError as e:
            if i < tries - 1:
                time.sleep(3 * (2 ** i))
                continue
            sys.exit("network: %s" % e)


def pcm_from(resp):
    for cand in resp.get("candidates", []):
        for part in cand.get("content", {}).get("parts", []):
            inline = part.get("inlineData") or part.get("inline_data")
            if inline and inline.get("data"):
                return base64.b64decode(inline["data"]), inline.get("mimeType", "audio/L16;rate=24000")
    raise SystemExit("no audio in response: %s" % json.dumps(resp)[:400])


def write_wav(pcm, mime, out):
    rate = 24000
    if "rate=" in mime:
        try:
            rate = int(mime.split("rate=")[1].split(";")[0])
        except ValueError:
            pass
    raw = out + ".pcm"
    with open(raw, "wb") as f:
        f.write(pcm)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", str(rate), "-ac", "1",
                    "-i", raw, "-ac", "1", "-ar", "48000", "-c:a", "pcm_s16le", out], check=True)
    os.remove(raw)
    d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "default=nw=1:nk=1", out], capture_output=True, text=True).stdout.strip()
    return float(d or 0)


def chunk_text(text, limit):
    if limit <= 0 or len(text) <= limit:
        return [text]
    lines, out, cur = text.splitlines(), [], ""
    for ln in lines:
        if not cur:
            cur = ln
        elif len(cur) + 1 + len(ln) <= limit:
            cur += "\n" + ln
        else:
            out.append(cur)
            cur = ln
    if cur:
        out.append(cur)
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--key-file", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "google.key"))
    ap.add_argument("--voice", default="Kore")
    ap.add_argument("--model", default=MODEL)
    ap.add_argument("--style", default=DEFAULT_STYLE)
    ap.add_argument("--sample", default=None)
    ap.add_argument("--voices", default="")
    ap.add_argument("--chunk", type=int, default=0, help="split into chunks of N chars (0 = whole text)")
    ap.add_argument("script", nargs="?")
    ap.add_argument("out", nargs="?")
    a = ap.parse_args()

    if a.list:
        print("\n".join(VOICES))
        return

    k = key(a)

    if a.sample:
        with open(a.sample, encoding="utf-8-sig") as f:
            text = f.read().strip()
        ids = [s.strip() for s in a.voices.split(",") if s.strip()] or VOICES[:3]
        os.makedirs("samples/gemini", exist_ok=True)
        for v in ids:
            r = call(k, a.style + "\n\n" + text, v, a.model)
            pcm, mime = pcm_from(r)
            out = "samples/gemini/%s.wav" % v
            print("%-24s %6.2f s" % (out, write_wav(pcm, mime, out)), flush=True)
        return

    if not (a.script and a.out):
        sys.exit("need: <script.txt> <out.wav> [--voice NAME]")
    with open(a.script, encoding="utf-8-sig") as f:
        text = f.read().strip()
    if not text:
        sys.exit("empty script")

    parts = chunk_text(text, a.chunk)
    os.makedirs(os.path.dirname(os.path.abspath(a.out)) or ".", exist_ok=True)
    pieces = []
    for i, p in enumerate(parts):
        r = call(k, a.style + "\n\n" + p, a.voice, a.model)
        pcm, mime = pcm_from(r)
        tmp = "%s.part%d.wav" % (a.out, i)
        pd = write_wav(pcm, mime, tmp)
        pieces.append(tmp)
        print("  part %d/%d  %.2f s" % (i + 1, len(parts), pd), flush=True)

    if len(pieces) == 1:
        os.replace(pieces[0], a.out)
    else:
        lst = a.out + ".txt"
        with open(lst, "w", encoding="utf-8") as f:
            for p in pieces:
                f.write("file '%s'\n" % os.path.abspath(p).replace("\\", "/"))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst,
                        "-c:a", "pcm_s16le", a.out], check=True)
        for p in pieces:
            os.remove(p)
        os.remove(lst)
    d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "default=nw=1:nk=1", a.out], capture_output=True, text=True).stdout.strip()
    print("%s  %s s  %d chars" % (a.out, d, len(text)))


if __name__ == "__main__":
    main()

