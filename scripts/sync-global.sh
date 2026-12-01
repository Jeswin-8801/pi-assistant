#!/usr/bin/env bash
#
# sync-global.sh
#
# Apply this repo's Pi template to Pi's global agent directory.
#
# Links skills/, prompts/, individual extension .ts files, SYSTEM.md, and
# AGENTS.md into the agent dir, then merges .pi/settings.json into the agent
# dir's settings.json while preserving global-only keys. Auth, sessions, npm
# caches, git caches, and DB files are never copied.
#
# Usage:
#   bash scripts/sync-global.sh [--force-template-model] [--install]
#
#   --force-template-model  Overwrite an existing global defaultProvider/defaultModel
#                           with the template's values.
#   --install               Run `pi --agent-dir <dir> update --extensions` after merging.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

AGENT_DIR="${PI_CODING_AGENT_DIR:-$HOME/.pi/agent}"
FORCE_TEMPLATE_MODEL=0
INSTALL=0

for arg in "$@"; do
	case "$arg" in
		--force-template-model) FORCE_TEMPLATE_MODEL=1 ;;
		--install) INSTALL=1 ;;
		-h | --help)
			echo "Usage: $0 [--force-template-model] [--install]"
			exit 0
			;;
		*)
			echo "Unknown option: $arg" >&2
			exit 1
			;;
	esac
done

TIMESTAMP="$(date +%Y%m%d%H%M%S)-$$"

log() { printf '%s\n' "$*"; }

# Link src to dest. If dest already points at src, leave it. If dest exists as
# anything else (real file/dir or a different symlink), back it up first.
link_path() {
	local src="$1" dest="$2"

	if [ -L "$dest" ] && [ "$(readlink "$dest")" = "$src" ]; then
		log "ok      $dest -> $src"
		return 0
	fi

	if [ -e "$dest" ] || [ -L "$dest" ]; then
		mv "$dest" "$dest.bak.$TIMESTAMP"
		log "backup  $dest -> $dest.bak.$TIMESTAMP"
	fi

	ln -s "$src" "$dest"
	log "link    $dest -> $src"
}

# Merge the repo template settings into the global settings file using Node.
merge_settings() {
	local template="$1" global="$2" force="$3"
	local tmp
	tmp="$(mktemp)"

	cat >"$tmp" <<'NODE'
const fs = require("node:fs");

const [, , templatePath, globalPath, forceFlag, timestamp] = process.argv;
const forceModel = forceFlag === "1";

const template = JSON.parse(fs.readFileSync(templatePath, "utf8"));

let global = {};
if (fs.existsSync(globalPath)) {
	const raw = fs.readFileSync(globalPath, "utf8").trim();
	if (raw) global = JSON.parse(raw);
}

// Normalize the legacy `tools` key to `defaultTools`.
if (template.tools !== undefined && template.defaultTools === undefined) {
	template.defaultTools = template.tools;
	delete template.tools;
}

// Start from the global file so global-only keys survive.
const merged = { ...global };

for (const [key, value] of Object.entries(template)) {
	if (key === "packages") continue;
	if (
		(key === "defaultProvider" || key === "defaultModel") &&
		!forceModel &&
		global[key] !== undefined
	) {
		continue; // preserve the existing global model choice
	}
	merged[key] = value;
}

// Union packages by source string, preserving order and avoiding duplicates.
// Entries may be plain strings or objects with a `source` field.
const packages = [];
const seen = new Set();
for (const entry of [...(global.packages || []), ...(template.packages || [])]) {
	const key = typeof entry === "string" ? entry : entry?.source;
	if (!key || seen.has(key)) continue;
	seen.add(key);
	packages.push(entry);
}
if (packages.length > 0) merged.packages = packages;

const output = `${JSON.stringify(merged, null, 2)}\n`;

// Only write (and back up) when the content actually changes.
const existing = fs.existsSync(globalPath) ? fs.readFileSync(globalPath, "utf8") : null;
if (existing === output) process.exit(0);

if (existing !== null) {
	fs.copyFileSync(globalPath, `${globalPath}.bak.${timestamp}`);
}
fs.writeFileSync(globalPath, output);
NODE

	if ! node "$tmp" "$template" "$global" "$force" "$TIMESTAMP"; then
		rm -f "$tmp"
		return 1
	fi
	rm -f "$tmp"
}

log "repo:      $REPO_ROOT"
log "agent dir: $AGENT_DIR"

mkdir -p "$AGENT_DIR"

# Directory links.
if [ -e "$REPO_ROOT/.pi/skills" ]; then
	link_path "$REPO_ROOT/.pi/skills" "$AGENT_DIR/skills"
fi
if [ -e "$REPO_ROOT/.pi/prompts" ]; then
	link_path "$REPO_ROOT/.pi/prompts" "$AGENT_DIR/prompts"
fi

# Individual extension files. Do NOT link the whole extensions dir: the
# permission system writes config/logs under <agent>/extensions/pi-permission-system/.
mkdir -p "$AGENT_DIR/extensions"
for src in "$REPO_ROOT"/.pi/extensions/*.ts; do
	[ -e "$src" ] || continue
	link_path "$src" "$AGENT_DIR/extensions/$(basename "$src")"
done

# Context files.
if [ -e "$REPO_ROOT/.pi/SYSTEM.md" ]; then
	link_path "$REPO_ROOT/.pi/SYSTEM.md" "$AGENT_DIR/SYSTEM.md"
fi
if [ -e "$REPO_ROOT/AGENTS.md" ]; then
	link_path "$REPO_ROOT/AGENTS.md" "$AGENT_DIR/AGENTS.md"
fi

# Settings merge.
merge_settings "$REPO_ROOT/.pi/settings.json" "$AGENT_DIR/settings.json" "$FORCE_TEMPLATE_MODEL"
log "merge   $AGENT_DIR/settings.json"

if [ "$INSTALL" -eq 1 ]; then
	if command -v pi >/dev/null 2>&1; then
		pi --agent-dir "$AGENT_DIR" update --extensions
	elif command -v pnpm >/dev/null 2>&1; then
		pnpm exec pi --agent-dir "$AGENT_DIR" update --extensions
	else
		echo "pi not found on PATH and pnpm unavailable; skipping --install" >&2
	fi
fi

log "done."
