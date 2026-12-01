# pi-assistant

A personal AI assistant template built on `@earendil-works/pi-coding-agent` with essential tools, plugins, and system configuration for intelligent context management.

## Features

- **Core Tools**: `bash`, `read` commands for system interaction
- **Plugins** (7 installed):
  - `pi-ultra-compact` — Automatic context compaction with graduated eviction (4 levels), generational compaction, circuit breaker
  - `cc-safety-net` — Error handling and recovery mechanisms for system operations
  - `pi-permission-system` — Permission management for system operations
  - `pi-context-tools` — Tools for system context management
  - `pi-web-access` — Remote web access capabilities
  - `pi-mempalace` — Memory palace system for organizing system knowledge (git source)
  - `pi-subagents-lite` — Lightweight subagent management

## System Graph

The project includes a SQLite-based system graph that tracks:
- Hardware specifications (CPU, RAM, storage)
- Network interfaces (IP addresses, domains)
- Enabled systemd services
- Network connectivity status

A seed script is available to populate the system graph:
```bash
pnpm seed-graph
```

## Local Extensions

- `.pi/extensions/secret-redactor.ts` — Scans tool outputs and masks `API_KEY=`, `TOKEN=`, `PASSWORD=` strings before saving to session history
- `.pi/extensions/yes-to-all.ts` — Registers `/yes-to-all` to enable the permission system's auto-approve and run tasks handsfree

## Getting Started

```bash
pnpm install          # install dependencies
pnpm seed-graph       # populate system graph with hardware/network/service data
pnpm run assistant    # launch the pi assistant
pnpm run check        # run a one-shot prompt check (pi -p)
```

## Project Layout

```
.
├── AGENTS.md              # project rules the agent follows
├── SYSTEM.md              # high-level assistant persona & system config
├── package.json           # scripts + dependencies
├── .gitignore             # ignores sensitive files, node_modules, db files
└── .pi/
    ├── settings.json      # provider, model, tools, compaction, packages
    ├── SYSTEM.md          # system graph & essential plugins docs
    ├── db/
    │   └── system-graph.ts  # SQLite schema for system graph
    ├── extensions/
    │   └── secret-redactor.ts  # secret redaction extension
    ├── prompts/           # organize, summarize, sys templates
    ├── skills/            # docs, fetch, media recipes
    ├── npm/               # npm package dependencies
    └── git/               # git-sourced packages (pi-mempalace)
```

## Configuration

Edit `.pi/settings.json` to change the default provider/model, enabled tools, compaction behavior, or packages:

```json
{
  "defaultProvider": "openrouter",
  "defaultModel": "openrouter/free",
  "defaultTools": ["bash", "read"],
  "enableSkillCommands": true,
  "compaction": {
    "enabled": true,
    "reserveTokens": 2000,
    "keepRecentTokens": 3000
  },
  "packages": [
    "npm:pi-ultra-compact",
    "npm:cc-safety-net",
    "npm:@gotgenes/pi-permission-system",
    "npm:pi-context-tools",
    "npm:pi-web-access",
    "git:github.com/Jabbslad/pi-mempalace",
    "npm:pi-subagents-lite"
  ]
}
```

## Global install

Apply this repo's template to Pi's global agent directory (`~/.pi/agent`, or
`$PI_CODING_AGENT_DIR` if set):

```bash
pnpm sync-global
# or
bash scripts/sync-global.sh
```

The script:

- Symlinks `skills/` and `prompts/` into the agent dir.
- Symlinks each `.ts` file from `.pi/extensions/` into the agent dir's
  `extensions/` (not the whole directory, so the permission system can keep its
  own state under `extensions/pi-permission-system/`).
- Symlinks `.pi/SYSTEM.md` and the repo `AGENTS.md`.
- Merges `.pi/settings.json` into the agent dir's `settings.json`, preserving
  global-only keys and unioning `packages`. An existing global
  `defaultProvider`/`defaultModel` is kept unless `--force-template-model` is
  passed.
- Backs up any real file/dir it replaces to `<name>.bak.<timestamp>`.

It never copies `auth.json`, sessions, npm/git caches, or DB files. Pass
`--install` to also run `pi --agent-dir <dir> update --extensions`.

## Handsfree mode

The `yes-to-all` extension wraps the permission system's per-session
auto-approve:

| Command | Effect |
|---------|--------|
| `/yes-to-all` or `/yes-to-all on` | Enable auto-approve for this session |
| `/yes-to-all off` | Disable auto-approve for this session |
| `/yes-to-all status` | Show auto-approve status |
| `/yes-to-all <task>` | Enable auto-approve, then submit `<task>` with an autonomy directive |

For headless runs, launch Pi with the flag:

```bash
pi -p --auto-approve "task"
```

Auto-approve answers `ask` prompts; an explicit `deny` still blocks.

## Skills

| Skill | Purpose |
|-------|---------|
| `docs` | Merge, split, convert, or extract text from PDFs/Office docs |
| `fetch` | Download web videos, audio, or clean article text |
| `media` | Compress, convert, or trim audio, video, and images |

## Prompt Templates

- `organize` — group files in a folder into clean categories (asks before moving)
- `summarize` — extract and summarize text from a file in concise bullets
- `sys` — report disk, memory, and top processes; flag anomalies

## Security

Sensitive files (`.env`, `*.key`, `*.pem`, `*.secret`, `*.token`, `*.sqlite`, session files) are excluded via `.gitignore`. The `secret-redactor` extension masks API keys, tokens, and passwords in tool outputs before they are saved to session history.

