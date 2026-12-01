// Pure configuration shared by the Node handler and Claude's native plugin module.
export const configLimit = 65536;
export const maxTimeoutMs = 2147483647;
export const envelope = 'Watchdog (automatic idle check, not a user message, answer, or approval).';
export const defaults = {
  timeoutMs: 3300000,
  message: 'If already-authorized work was left unfinished, continue it. If background work is pending, check it once; this check does not mean it finished. Otherwise (task done, waiting on the user, or paused on purpose) change nothing and reply in one short line.',
};
export function settings(document) {
  const candidate = document?.watchdog;
  return {
    timeoutMs: Number.isSafeInteger(candidate?.timeoutMs) && candidate.timeoutMs > 0 && candidate.timeoutMs <= maxTimeoutMs
      ? candidate.timeoutMs : defaults.timeoutMs,
    message: typeof candidate?.message === 'string' && candidate.message.trim()
      && candidate.message.length <= configLimit ? candidate.message : defaults.message,
  };
}
export function parseSettings(text) {
  try {
    if (new TextEncoder().encode(text).length > configLimit) return { ...defaults };
    return settings(JSON.parse(text));
  } catch { return { ...defaults }; }
}
export function idle(ms) {
  const n = Number.isFinite(ms) && ms > 0 ? ms : defaults.timeoutMs;
  if (n < 60000) return `${Math.max(1, Math.round(n / 1000))}s`;
  if (n < 3600000 || n % 3600000) return `${Math.round(n / 60000)}m`;
  return `${n / 3600000}h`;
}
export function reminder(config) { return `${envelope} Idle for ${idle(config.timeoutMs)}.\n${config.message}`; }
export function isReminder(text) { return typeof text === 'string' && text.slice(0, 1024).includes(envelope); }
