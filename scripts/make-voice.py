#!/usr/bin/env python3
"""Turns scripts/phrases.json into audio files in public/audio using the free, open-source Kokoro voice.

One-time setup (about 350 MB of model files, no account or key needed):
    pip install kokoro-onnx soundfile
    curl -L -o kokoro-v1.0.onnx https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx
    curl -L -o voices-v1.0.bin   https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin
    (also needs ffmpeg installed)

Run:  npx tsx scripts/list-phrases.ts && python3 scripts/make-voice.py
It only makes files that do not exist yet, so re-running after adding phrases is quick.
Delete public/audio/*.mp3 first if you change the voice, pitch or speed.
"""
import json, os, subprocess, sys, tempfile
import soundfile as sf
from kokoro_onnx import Kokoro

VOICE = os.environ.get("AUSYM_VOICE", "af_heart")   # the chosen voice
PITCH = float(os.environ.get("AUSYM_PITCH", "1.14"))  # >1 = higher and more playful, same speed
SPEED = float(os.environ.get("AUSYM_SPEED", "0.82"))  # <1 = slower, gentler for children
MODEL = os.environ.get("KOKORO_MODEL", "kokoro-v1.0.onnx")
VOICES = os.environ.get("KOKORO_VOICES", "voices-v1.0.bin")

rows = json.load(open("scripts/phrases.json"))
os.makedirs("public/audio", exist_ok=True)
todo = [r for r in rows if not os.path.exists(f"public/audio/{r['file']}")]
print(f"{len(rows)} phrases, {len(todo)} to make")
if not todo:
    sys.exit(0)

k = Kokoro(MODEL, VOICES)
for n, r in enumerate(todo, 1):
    samples, sr = k.create(r["text"], voice=VOICE, speed=SPEED, lang="en-us")
    with tempfile.TemporaryDirectory() as d:
        wav = os.path.join(d, "a.wav")
        sf.write(wav, samples, sr)
        # raise the pitch without changing the speed, trim silence at both ends, save a small mp3
        af = (f"asetrate={sr}*{PITCH},aresample={sr},atempo={1/PITCH:.4f},"
              "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,"
              "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", af, "-ac", "1", "-b:a", "64k",
                        f"public/audio/{r['file']}"], check=True)
    if n % 50 == 0:
        print(f"  {n}/{len(todo)}")
print("done")
