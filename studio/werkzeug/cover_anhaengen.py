"""Hängt cover.jpg als kurzes Schlussbild an video.mp4 an → video_upload.mp4 + cover_offset.txt.

Aufruf:  python3 werkzeug/cover_anhaengen.py <produktionsordner>
Buffer kann TikTok/Instagram nur ein Videobild als Cover geben (thumbnailOffset in ms).
Darum steht das Cover 0,5 s am Ende im Video; der Offset zeigt auf die Mitte davon.
video.mp4 bleibt unverändert, hochgeladen wird video_upload.mp4.
"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

DAUER = 0.5  # s Cover am Ende; kurz genug, dass es im Loop kaum auffällt


def laenge(datei: Path) -> float:
    aus = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(datei)],
                         capture_output=True, text=True, check=True).stdout
    return float(aus.strip())


def main() -> None:
    if len(sys.argv) < 2:
        raise SystemExit(__doc__)
    ordner = Path(sys.argv[1]).resolve()
    video, cover = ordner / "video.mp4", ordner / "cover.jpg"
    for d in (video, cover):
        if not d.exists():
            raise SystemExit(f"Fehlt: {d}  (erst render.py bzw. cover.py)")
    ziel = ordner / "video_upload.mp4"
    filt = (f"[1:v]scale=1080:1920,format=yuv420p,fps=30,trim=duration={DAUER},setsar=1[c];"
            "[0:v]format=yuv420p,setsar=1[v];[v][c]concat=n=2:v=1:a=0[vo];"
            f"[0:a]apad=pad_dur={DAUER}[ao]")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", str(video), "-loop", "1", "-t", str(DAUER), "-i", str(cover),
                    "-filter_complex", filt, "-map", "[vo]", "-map", "[ao]", "-c:v", "libx264", "-crf", "18",
                    "-preset", "medium", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", str(ziel)], check=True)
    alt, neu = laenge(video), laenge(ziel)
    assert abs(neu - alt - DAUER) < 0.15, f"Länge stimmt nicht: {alt:.2f} → {neu:.2f}"
    offset = int((alt + DAUER / 2) * 1000)
    (ordner / "cover_offset.txt").write_text(f"{offset}\n", encoding="utf-8")
    print(f"{ziel.name}: {neu:.2f} s · thumbnailOffset = {offset} ms")


if __name__ == "__main__":
    main()
