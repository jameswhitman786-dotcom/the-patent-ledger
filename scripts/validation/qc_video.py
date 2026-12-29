#!/usr/bin/env python3
"""
QC Validator: verifies MP4 via ffprobe, measures integrated LUFS loudness,
checks for unintended black frames, and outputs a 4x3 contact sheet covering all 12 shots.
"""
import json
import subprocess
import sys
from pathlib import Path
from PIL import Image, ImageDraw

video = Path(sys.argv[1]) if len(sys.argv) > 1 else Path("out/ep23_pilot_60s_fr.mp4")
if not video.exists():
    sys.exit(f"[QC FAIL] File not found: {video}")

root = Path(__file__).resolve().parents[2]
sheet_out = root / "out" / "ep23_contact_sheet.jpg"
tmp_dir = root / "out" / "frames"
tmp_dir.mkdir(parents=True, exist_ok=True)

# 1. ffprobe JSON metadata
probe_raw = subprocess.check_output(
    [
        "ffprobe", "-v", "error", "-print_format", "json",
        "-show_format", "-show_streams", str(video),
    ],
    text=True,
)
meta = json.loads(probe_raw)
v_stream = next(s for s in meta["streams"] if s["codec_type"] == "video")
a_stream = next(s for s in meta["streams"] if s["codec_type"] == "audio")
s_stream = next((s for s in meta["streams"] if s["codec_type"] == "subtitle"), None)

print("=== FFPROBE SUMMARY ===")
print(f"File:       {video} ({int(meta['format']['size']) / (1024*1024):.2f} MB)")
print(f"Duration:   {float(meta['format']['duration']):.2f} s")
print(f"Video:      {v_stream['codec_name']} {v_stream['width']}x{v_stream['height']} @ {v_stream['r_frame_rate']} pix_fmt={v_stream['pix_fmt']}")
print(f"Audio:      {a_stream['codec_name']} {a_stream['sample_rate']} Hz ch={a_stream['channels']}")
print(f"Subtitles:  {s_stream['codec_name'] if s_stream else 'NONE'} lang={s_stream.get('tags', {}).get('language') if s_stream else 'N/A'}")

# 2. Integrated loudness check (ebur128)
ebur = subprocess.run(
    ["ffmpeg", "-nostats", "-i", str(video), "-filter_complex", "ebur128=peak=true", "-f", "null", "-"],
    capture_output=True, text=True,
)
for line in ebur.stderr.splitlines():
    if "I:" in line or "LRA:" in line or "Peak:" in line:
        print("LOUDNESS:", line.strip())

# 3. Black frame detect (ignoring last 0.6s intentional fade)
bd = subprocess.run(
    ["ffmpeg", "-t", "59.0", "-i", str(video), "-vf", "blackdetect=d=0.25:pix_th=0.05", "-an", "-f", "null", "-"],
    capture_output=True, text=True,
)
blacks = [l for l in bd.stderr.splitlines() if "blackdetect" in l]
print(f"Black frames (0-59s): {len(blacks)}")
for b in blacks:
    print("  ", b)

# 4. Build 4x3 contact sheet sampling the peak visual moment of each 5s shot
sample_times = [2.0, 7.5, 12.5, 17.5, 22.8, 27.6, 32.35, 37.8, 42.85, 47.8, 52.8, 57.2]
thumbs = []
tw, th = 480, 270
for idx, t in enumerate(sample_times):
    fp = tmp_dir / f"shot_{idx+1:02d}.jpg"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t:.2f}", "-i", str(video), "-frames:v", "1", "-q:v", "3", str(fp)],
        check=True,
    )
    im = Image.open(fp).convert("RGB").resize((tw, th), Image.Resampling.LANCZOS)
    d = ImageDraw.Draw(im)
    d.rectangle([6, 6, 122, 30], fill=(24, 21, 18))
    d.text((12, 11), f"S{idx+1:02d} @ {t:.1f}s", fill=(243, 236, 224))
    thumbs.append(im)

sheet = Image.new("RGB", (tw * 4, th * 3), (32, 29, 25))
for i, im in enumerate(thumbs):
    r, c = divmod(i, 4)
    sheet.paste(im, (c * tw, r * th))
sheet.save(sheet_out, quality=90)
print(f"[CONTACT SHEET OK] {sheet_out} ({sheet.size[0]}x{sheet.size[1]})")
