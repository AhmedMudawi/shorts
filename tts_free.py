#!/usr/bin/env python3
"""Free Arabic TTS (Microsoft Edge neural voices) for the shorts.

Usage:
  python tts_free.py --list
  python tts_free.py script.txt out.wav --voice ar-SA-HamedNeural [--rate -5%]
  python tts_free.py --sample script.txt --voices ar-SA-HamedNeural,ar-KW-FahedNeural

Reads UTF-8 scripts (never pass Arabic on the command line on Windows).
"""
import argparse, asyncio, os, subprocess, sys
import edge_tts

AR = "ar-"


def voices():
    return [v for v in asyncio.run(edge_tts.list_voices()) if v["Locale"].startswith(AR)]


async def render(text, voice, out_mp3, rate="+0%", pitch="+0Hz"):
    c = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    await c.save(out_mp3)


def to_wav(mp3, wav):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ac", "1", "-ar", "48000",
                    "-c:a", "pcm_s16le", wav], check=True)
    os.remove(mp3)
    d = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
                        "-of", "default=nw=1:nk=1", wav], capture_output=True, text=True).stdout.strip()
    return float(d or 0)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--list", action="store_true")
    ap.add_argument("--sample", default=None, help="script file to test across voices")
    ap.add_argument("--voices", default="")
    ap.add_argument("--voice", default="ar-SA-HamedNeural")
    ap.add_argument("--rate", default="+0%")
    ap.add_argument("--pitch", default="+0Hz")
    ap.add_argument("script", nargs="?")
    ap.add_argument("out", nargs="?")
    a = ap.parse_args()

    if a.list:
        for v in voices():
            print("%-26s %-6s %s" % (v["ShortName"], v["Gender"], v["Locale"]))
        return

    if a.sample:
        with open(a.sample, encoding="utf-8-sig") as f:
            text = f.read().strip()
        ids = [s.strip() for s in a.voices.split(",") if s.strip()] or ["ar-SA-HamedNeural"]
        os.makedirs("samples", exist_ok=True)
        for vid in ids:
            mp3 = "samples/_tmp_%s.mp3" % vid
            out = "samples/%s.wav" % vid
            asyncio.run(render(text, vid, mp3, a.rate, a.pitch))
            print("%-50s %.2f s" % (out, to_wav(mp3, out)))
        return

    if not (a.script and a.out):
        sys.exit("need: <script.txt> <out.wav>")
    with open(a.script, encoding="utf-8-sig") as f:
        text = f.read().strip()
    if not text:
        sys.exit("empty script")
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    asyncio.run(render(text, a.voice, a.out + ".mp3", a.rate, a.pitch))
    print("%s  %.3f s  %d chars" % (a.out, to_wav(a.out + ".mp3", a.out), len(text)))


if __name__ == "__main__":
    main()
