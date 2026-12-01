---
name: media
description: Compress, convert, or trim audio, video, and images via CLI.
---

# Media Recipes (Single-Command Execution)

- **Compress video (WhatsApp/web):** `ffmpeg -i "in.mp4" -vcodec libx264 -crf 28 -preset fast -acodec aac -b:a 128k "out.mp4"`
- **Extract audio (MP3):** `ffmpeg -i "in.mp4" -vn -ab 192k "out.mp3"`
- **Trim video without re-encoding:** `ffmpeg -ss 00:01:00 -to 00:02:30 -i "in.mp4" -c copy "clip.mp4"`
- **Batch resize/compress images:** `mogrify -resize 1920x1920\> -quality 82 *.jpg` (or `ffmpeg -i in.png -q:v 3 out.jpg`)
- Always check if output file exists first; never overwrite originals without confirmation.
