/**
 * yes-to-all
 *
 * Registers `/yes-to-all`, a handsfree wrapper around the permission system's
 * per-session auto-approve. It turns auto-approve on and can submit a task with
 * an autonomy directive so the agent keeps working without asking.
 *
 * Usage:
 *   /yes-to-all            enable auto-approve for this session
 *   /yes-to-all on         enable auto-approve for this session
 *   /yes-to-all off        disable auto-approve for this session
 *   /yes-to-all status     show auto-approve status
 *   /yes-to-all <task>     enable auto-approve, then submit <task> handsfree
 *
 * Requires `@gotgenes/pi-permission-system`. Auto-approve answers `ask`
 * prompts; an explicit `deny` still blocks.
 */

import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

/** Matches the permission system's command, allowing a numeric dedupe suffix. */
const PERMISSION_COMMAND_PATTERN = /^permission-system:auto-approve(?::\d+)?$/;

/** Directive appended to a submitted task so the agent works without asking. */
const AUTONOMY_DIRECTIVE = [
	"Operate autonomously until the task is complete.",
	"Do not ask for confirmation or clarification.",
	"Make safe, reasonable assumptions when details are missing.",
	"If you hit an explicit deny that blocks progress, report it and continue with the remaining work.",
].join(" ");

/** Find the permission system's auto-approve command name, if it is loaded. */
function findPermissionCommand(pi: ExtensionAPI): string | undefined {
	return pi.getCommands().find((command) => PERMISSION_COMMAND_PATTERN.test(command.name))?.name;
}

export default function yesToAll(pi: ExtensionAPI): void {
	pi.registerCommand("yes-to-all", {
		description: "Enable auto-approve and optionally run a task handsfree",
		handler: async (args, ctx) => {
			const trimmed = args.trim();
			const commandName = findPermissionCommand(pi);

			if (!commandName) {
				ctx.ui.notify(
					"@gotgenes/pi-permission-system is not loaded; /yes-to-all needs it.",
					"warning",
				);
				return;
			}

			// Ordering relies on the permission system's auto-approve command
			// handler being synchronous: the state flips before the next message.
			const dispatch = (suffix: string): void => {
				const text = `/${commandName}${suffix}`;
				if (ctx.isIdle()) {
					pi.sendUserMessage(text, { expandPromptTemplates: true });
				} else {
					pi.sendUserMessage(text, { expandPromptTemplates: true, deliverAs: "steer" });
				}
			};

			const lower = trimmed.toLowerCase();

			if (trimmed === "" || lower === "on") {
				dispatch(" on");
				return;
			}

			if (lower === "off") {
				dispatch(" off");
				return;
			}

			if (lower === "status") {
				dispatch(" status");
				return;
			}

			// Anything else is a task to run handsfree.
			if (!ctx.isIdle()) {
				ctx.ui.notify(
					"Agent is busy; wait for it to finish before submitting a task.",
					"warning",
				);
				return;
			}

			dispatch(" on");
			pi.sendUserMessage(`${trimmed}\n\n${AUTONOMY_DIRECTIVE}`);
			ctx.ui.notify("Auto-approve enabled; task submitted in handsfree mode.", "info");
		},
	});
}
