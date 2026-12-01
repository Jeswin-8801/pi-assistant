---
name: fetch
description: Download web videos, audio, or clean article text via CLI.
---

# Web & Media Fetch

- **Download best MP4:** `yt-dlp -f "bv*[ext=mp4]+ba[ext=m4a]/b[ext=mp4]" -o "%(title)s.%(ext)s" "URL"`
- **Download audio only:** `yt-dlp -x --audio-format mp3 -o "%(title)s.%(ext)s" "URL"`
- **Read webpage without HTML bloat:** `curl -sL "URL" | pandoc -f html -t plain | head -n 120`
- Never `curl` raw HTML directly into stdout without stripping tags.
