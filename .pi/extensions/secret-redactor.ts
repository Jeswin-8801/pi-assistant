import { Message } from 'pi';

/**
 * Masks sensitive info (API_KEY=, TOKEN=, PASSWORD=) in content fields.
 */
export function maskSensitiveInfo(content: string): string {
  const patterns = [
    /API_KEY\s*=\s*[=:]\s*['"]?([^'"]+)['"]?/g,
    /TOKEN\s*=\s*[=:]\s*['"]?([^'"]+)['"]?/g,
    /PASSWORD\s*=\s*[=:]\s*['"]?([^'"]+)['"]?/g,
    /key\s*:\s*[=:]\s*['"]?([^'"]+)['"]?/gi,
    /token\s*:\s*[=:]\s*['"]?([^'"]+)['"]?/gi,
    /password\s*:\s*[=:]\s*['"]?([^'"]+)['"]?/gi,
  ];

  let result = content;
  for (const regex of patterns) {
    result = result.replace(regex, '[REDACTED]');
  }
  return result;
}

// Hook into message processing to redact before saving
export function processMessage(message: Message): Message {
  if (message.content && typeof message.content === 'string') {
    message.content = maskSensitiveInfo(message.content);
  }
  return message;
}