import { logger } from '../logger';

/**
 * Verbosity levels:
 *   0 — silent: no trace logs emitted (production default)
 *   1 — verbose: full per-decision trace logs (development default)
 *
 * Override via BOT_VERBOSITY env var (e.g. BOT_VERBOSITY=1).
 * Falls back to 1 when ENVIRONMENT=development, 0 otherwise.
 */
const verbosity: number =
    process.env.BOT_VERBOSITY !== undefined
        ? parseInt(process.env.BOT_VERBOSITY, 10)
        : process.env.ENVIRONMENT === 'development' ? 1 : 0;

/** Verbose trace log — only emitted when verbosity >= 1. */
export function botLog(message: string): void {
    if (verbosity >= 1) {
        logger.info(message);
    }
}

/** Always-on warn — not gated by verbosity. */
export const botWarn = (message: string) => logger.warn(message);

/** Always-on error — not gated by verbosity. */
export const botError = (message: string, meta?: object) => logger.error(message, meta);
