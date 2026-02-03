import { z } from 'zod';
import path from 'path';
import fs from 'node:fs/promises';
import { logger } from './logger';
import { defaultMaxOngoingGames } from './env';

const MaxOngoingGamesSchema = z
    .coerce
    .number()
    .int()
    .min(-1)
    .max(500);

const MaintenanceAtSchema = z.preprocess(
    (val) => {
        if (val === '' || val === undefined) {
            return null;
        }
        return val;
    },
    z.union([z.string().datetime(), z.null()])
);

const RuntimeSettingsSchema = z
    .object({
        maxOngoingGames: MaxOngoingGamesSchema,
        // ISO timestamp, or null when no maintenance is scheduled.
        maintenanceAt: MaintenanceAtSchema.optional(),
    })
    .transform((data) => ({
        ...data,
        maintenanceAt: data.maintenanceAt ?? null,
    }));

export type RuntimeSettings = z.infer<typeof RuntimeSettingsSchema>;

// Persist outside the build folder so rebuilds don't wipe it.
const SETTINGS_FILE_PATH = path.resolve(process.cwd(), 'data/runtime-settings.json');

let runtimeSettings: RuntimeSettings = {
    maxOngoingGames: defaultMaxOngoingGames,
    maintenanceAt: null,
};

export function getRuntimeSettings(): RuntimeSettings {
    return runtimeSettings;
}

const MAINTENANCE_BLOCK_WINDOW_MS = 30 * 60 * 1000;

export function getMaintenanceLockInfo(nowMs: number = Date.now()): {
    maintenanceAt: string | null;
    lockStartsAt: string | null;
    isLocked: boolean;
} {
    if (!runtimeSettings.maintenanceAt) {
        return { maintenanceAt: null, lockStartsAt: null, isLocked: false };
    }

    const maintenanceAtMs = new Date(runtimeSettings.maintenanceAt).getTime();
    const lockStartsAtMs = maintenanceAtMs - MAINTENANCE_BLOCK_WINDOW_MS;

    return {
        maintenanceAt: runtimeSettings.maintenanceAt,
        lockStartsAt: new Date(lockStartsAtMs).toISOString(),
        isLocked: nowMs >= lockStartsAtMs,
    };
}

export function areNewGamesBlocked(nowMs: number = Date.now()): boolean {
    return getMaintenanceLockInfo(nowMs).isLocked;
}

async function persistRuntimeSettingsToDisk(): Promise<void> {
    try {
        await fs.mkdir(path.dirname(SETTINGS_FILE_PATH), { recursive: true });
        await fs.writeFile(SETTINGS_FILE_PATH, JSON.stringify(runtimeSettings, null, 2), 'utf8');
    } catch (error) {
        logger.error('runtimeSettings: failed to persist settings', {
            error: { message: (error as Error).message, stack: (error as Error).stack },
            filePath: SETTINGS_FILE_PATH,
        });
    }
}

export async function loadRuntimeSettingsFromDisk(): Promise<void> {
    try {
        const raw = await fs.readFile(SETTINGS_FILE_PATH, 'utf8');
        const parsed = RuntimeSettingsSchema.safeParse(JSON.parse(raw));
        if (!parsed.success) {
            logger.warn('runtimeSettings: invalid settings file, ignoring', {
                filePath: SETTINGS_FILE_PATH,
                error: parsed.error.message,
            });
            return;
        }

        runtimeSettings = parsed.data;
        logger.info('runtimeSettings: loaded settings from disk', {
            filePath: SETTINGS_FILE_PATH,
            runtimeSettings,
        });
    } catch (error) {
        // Missing file is expected on first run; keep defaults.
        const err = error as NodeJS.ErrnoException;
        if (err?.code !== 'ENOENT') {
            logger.warn('runtimeSettings: failed to read settings file, using defaults', {
                filePath: SETTINGS_FILE_PATH,
                error: { message: err.message, stack: err.stack, code: err.code },
            });
        }
    }
}

export async function updateRuntimeSettings(patch: Partial<RuntimeSettings>): Promise<RuntimeSettings> {
    // Treat `undefined` as "not provided" (do not overwrite existing settings).
    const cleanedPatch: Partial<RuntimeSettings> = {};
    if (patch.maxOngoingGames !== undefined) {
        cleanedPatch.maxOngoingGames = patch.maxOngoingGames;
    }
    if (patch.maintenanceAt !== undefined) {
        cleanedPatch.maintenanceAt = patch.maintenanceAt;
    }

    const merged = { ...runtimeSettings, ...cleanedPatch };

    const parsed = RuntimeSettingsSchema.safeParse(merged);
    if (!parsed.success) {
        const message = parsed.error.issues.map((i) => i.message).join(', ');
        throw Object.assign(new Error(message || 'Invalid runtime settings'), { status: 400 });
    }

    runtimeSettings = parsed.data;
    await persistRuntimeSettingsToDisk();

    logger.info('runtimeSettings: updated', { runtimeSettings });

    return runtimeSettings;
}

