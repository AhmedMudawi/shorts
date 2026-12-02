#!/usr/bin/env python3
"""ElevenLabs TTS for the 'Hekayat' shorts.

Usage:
  python tts.py --list                         # voices on this account
  python tts.py --sample "نص قصير"             # 3 candidate voices -> samples/
  python tts.py script.txt out.wav --voice ID  # one script -> 48k mono wav

Key: ELEVENLABS_API_KEY env var, or --key-file (default: ../eleven.key).
No dependencies beyond ffmpeg.
"""
import argparse, json, os, subprocess, sys, time, urllib.error, urllib.request

API = "https://api.elevenlabs.io/v1"
DEFAULT_MODEL = "eleven_multilingual_v2"
VOICE_SETTINGS = {"stability": 0.45, "similarity_boost": 0.78, "style": 0.38, "use_speaker_boost": True}


def key(args):
    k = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if k:
        return k
    p = args.key_file
    if p and os.path.exists(p):
        with open(p, "r", encoding="utf-8-sig") as f:
            return f.read().strip()
    sys.exit("no key: set ELEVENLABS_API_KEY or write it to %s" % (args.key_file or "eleven.key"))


def call(method, path, k, body=None, raw=False, tries=4):
    url = API + path
    data = json.dumps(body).encode("utf-8") if body is not None else None
    for attempt in range(tries):
        req = urllib.request.Request(url, data=data, method=method)
        req.add_header("xi-api-key", k)
        if data:
            req.add_header("Content-Type", "application/json")
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                payload = r.read()
            return payload if raw else json.loads(payload)
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", "replace")[:400]
            if e.code in (429, 500, 502, 503) and attempt < tries - 1:
                time.sleep(2 ** attempt)
                continue
            sys.exit("HTTP %s: %s" % (e.code, detail))
        except urllib.error.URLError as e:
            if attempt < tries - 1:
                time.sleep(2 ** attempt)
                continue
            sys.exit("network: %s" % e)


def voices(k):
    return call("GET", "/voices", k)["voices"]


def synth(text, voice_id, k, model=DEFAULT_MODEL, out_format="mp3_44100_128"):
    body = {"text": text, "model_id": model, "voice_settings": VOICE_SETTINGS}
    return call("POST", "/text-to-speech/%s?output_format=%s" % (voice_id, out_format), k, body, raw=True)


def to_wav(mp3_bytes, out_wav):
    tmp = out_wav + ".mp3"
    with open(tmp, "wb") as f:
        f.write(mp3_bytes)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", tmp, "-ac", "1", "-ar", "48000",
                    "-c:a", "pcm_s16le", out_wav], check=True)
    os.remove(tmp)
    dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                          "-of", "default=nw=1:nk=1", out_wav], capture_output=True, text=True).stdout.strip()
    return float(dur or 0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--key-file", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "eleven.key"))
    ap.add_argument("--voice", default=None)
    ap.add_argument("--model", default=DEFAULT_MODEL)
    ap.add_argument("--sample", default=None, help="text to test across candidate voices")
    ap.add_argument("--sample-voices", default=None, help="comma separated voice ids")
    ap.add_argument("script", nargs="?")
    ap.add_argument("out", nargs="?")
    args = ap.parse_args()
    k = key(args)

    if args.list:
        for v in voices(k):
            lab = v.get("labels") or {}
            print("%s  %-24s  %s" % (v["voice_id"], v.get("name", "?"),
                                     ", ".join("%s=%s" % (a, b) for a, b in lab.items())))
        return

    if args.sample:
        ids = [s.strip() for s in (args.sample_voices or "").split(",") if s.strip()]
        if not ids:
            ids = [v["voice_id"] for v in voices(k)[:3]]
        os.makedirs("samples", exist_ok=True)
        for i, vid in enumerate(ids):
            raw = synth(args.sample, vid, k, args.model)
            name = "samples/voice_%d_%s.wav" % (i + 1, vid[:8])
            dur = to_wav(raw, name)
            print("%s  %.2f s" % (name, dur))
        return

    if not (args.script and args.out):
        sys.exit("need: <script.txt> <out.wav> [--voice ID]")
    with open(args.script, "r", encoding="utf-8-sig") as f:
        text = f.read().strip()
    if not text:
        sys.exit("empty script")
    vid = args.voice or voices(k)[0]["voice_id"]
    raw = synth(text, vid, k, args.model)
    dur = to_wav(raw, args.out)
    print("%s  %.3f s  %d chars" % (args.out, dur, len(text)))


if __name__ == "__main__":
    main()
