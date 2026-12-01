# pi-assistant

A lightweight, CLI-first personal assistant template built on the
[`@earendil-works/pi-coding-agent`](https://www.npmjs.com/package/@earendil-works/pi-coding-agent)
harness. It ships with sensible project rules, reusable prompt templates, and
bundled skills for documents, web fetching, and media processing.

## Features

- **CLI-first**: prefers native utilities (`ffmpeg`, `pdftotext`, `yt-dlp`, …) over custom scripts.
- **Configurable**: provider, model, tools, and compaction tuned in `.pi/settings.json`.
- **Skills**: packaged recipes for docs, fetch, and media tasks.
- **Prompt templates**: ready-to-run workflows under `.pi/prompts/`.

## Requirements

- Node.js with [pnpm](https://pnpm.io/) `^11.21.0`
- Common CLI tools depending on the skills you use: `ffmpeg`, `pandoc`,
  `pdftotext`/`pdfunite`/`pdftk`, `yt-dlp`, `curl`, ImageMagick (`mogrify`).

## Getting started

```bash
pnpm install          # install dependencies
pnpm run assistant    # launch the pi assistant
pnpm run check        # run a one-shot prompt check (pi -p)
```

## Project layout

```
.
├── AGENTS.md          # project rules the agent follows
├── SYSTEM.md          # high-level assistant persona
├── package.json       # scripts + dependency
└── .pi/
    ├── settings.json  # provider, model, tools, compaction
    ├── prompts/       # organize, summarize, sys templates
    └── skills/        # docs, fetch, media recipes
```

## Configuration

Edit `.pi/settings.json` to change the default provider/model, enabled tools, or
compaction behavior:

```json
{
  "defaultProvider": "openrouter",
  "defaultModel": "openrouter/free",
  "tools": ["bash", "read"],
  "enableSkillCommands": true
}
```

## Skills

| Skill   | Purpose                                             |
| ------- | --------------------------------------------------- |
| `docs`  | Merge, split, convert, or extract text from PDFs/Office docs |
| `fetch` | Download web videos, audio, or clean article text   |
| `media` | Compress, convert, or trim audio, video, and images |

## Prompt templates

- `organize` — group files in a folder into clean categories (asks before moving).
- `summarize` — extract and summarize text from a file in concise bullets.
- `sys` — report disk, memory, and top processes; flag anomalies.

## License

ISC