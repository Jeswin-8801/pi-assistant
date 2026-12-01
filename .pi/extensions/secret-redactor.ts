/**
 * secret-redactor
 *
 * Scans tool_result outputs (like journalctl, systemctl show, env dumps)
 * and masks API_KEY=, TOKEN=, PASSWORD= strings before they are saved in
 * session history.
 */

import type { Message } from "pi";

interface SecretRedactorConfig {
	enabled?: boolean;
	patterns?: string[];
}

/**
 * Default sensitive patterns to redact
 */
const DEFAULT_PATTERNS = [
	/API_KEY\s*=\s*['"]?([^'"]+)['"]?/g,
	/TOKEN\s*=\s*['"]?([^'"]+)['"]?/g,
	/PASSWORD\s*=\s*['"]?([^'"]+)['"]?/g,
	/key\s*:\s*['"]?([^'"]+)['"]?/gi,
	/token\s*:\s*['"]?([^'"]+)['"]?/gi,
	/password\s*:\s*['"]?([^'"]+)['"]?/gi,
];

/**
 * Redacts sensitive values in a string
 */
function redactSecrets(content: string, patterns: RegExp[]): string {
	let result = content;
	for (const regex of patterns) {
		result = result.replace(regex, "[REDACTED]");
	}
	return result;
}

/**
 * Process a message and redact sensitive content
 */
function processMessage(message: Message, patterns: RegExp[]): Message {
	if (!message.content) return message;

	if (typeof message.content === "string") {
		return {
			...message,
			content: redactSecrets(message.content, patterns),
		};
	}

	// Handle array content (text + image blocks)
	if (Array.isArray(message.content)) {
		const processed = message.content.map((block: any) => {
			if (block.type === "text" && typeof block.text === "string") {
				return { ...block, text: redactSecrets(block.text, patterns) };
			}
			return block;
		});
		return { ...message, content: processed };
	}

	return message;
}

/**
 * Pi extension factory function
 */
export default function secretRedactor(
	pi: any,
	config: SecretRedactorConfig = {},
): void {
	const { enabled = true, patterns = [] } = config;

	if (!enabled) {
		console.log("secret-redactor: disabled via config");
		return;
	}

	const allPatterns = [...DEFAULT_PATTERNS, ...patterns.map((p) => new RegExp(p, "gi"))];

	// Hook into session message processing to redact before saving
	if (typeof pi.on === "function") {
		pi.on("message_save", (event: any) => {
			if (!event?.message) return;

			// Only redact tool messages (tool outputs often contain env vars)
			if (event.message.role === "tool") {
				const redacted = processMessage(event.message, allPatterns);
				return { message: redacted };
			}

			// Also check assistant messages for potential leaks
			if (event.message.role === "assistant") {
				const redacted = processMessage(event.message, allPatterns);
				return { message: redacted };
			}
		});
	}
}

export { redactSecrets, processMessage };