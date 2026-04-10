import { z } from 'zod';
import { logger } from './logger';
import { defaultMaxOngoingGames } from './env';
import { getMongoDbServiceAsync } from './services/MongoDBService';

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
        // ISO datetime; null/undefined when format refresh timestamp is not set.
        gameFormatLastUpdatedAt: z
            .string()
            .datetime()
            .nullable()
            .optional(),
        // ID of the currently active Lorcana set (e.g. "set11"). Auto-detected on startup if absent.
        currentSetId: z.string().optional(),
    })
    .transform((data) => ({
        ...data,
        maintenanceAt: data.maintenanceAt ?? null,
        gameFormatLastUpdatedAt: data.gameFormatLastUpdatedAt ?? null,
    }));

export type RuntimeSettings = z.infer<typeof RuntimeSettingsSchema>;

let runtimeSettings: RuntimeSettings = {
    maxOngoingGames: defaultMaxOngoingGames,
    maintenanceAt: null,
    gameFormatLastUpdatedAt: null,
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

export async function loadRuntimeSettingsFromDb(): Promise<void> {
    try {
        const dbService = await getMongoDbServiceAsync();
        if (!dbService) {
            logger.warn('runtimeSettings: MongoDB service unavailable; using defaults');
            return;
        }

        const serverSettings = await dbService.getServerSettingsAsync();
        if (!serverSettings) {
            logger.warn('runtimeSettings: no server settings found; using defaults');
            return;
        }

        const parsed = RuntimeSettingsSchema.safeParse({
            maxOngoingGames: serverSettings.maxOngoingGames ?? defaultMaxOngoingGames,
            maintenanceAt: serverSettings.maintenanceAt ?? null,
            gameFormatLastUpdatedAt: serverSettings.gameFormatLastUpdatedAt ?? null,
            currentSetId: serverSettings.currentSetId,
        });

        if (!parsed.success) {
            logger.warn('runtimeSettings: invalid server settings; using defaults', {
                error: parsed.error.message,
            });
            return;
        }

        runtimeSettings = parsed.data;
        logger.info('runtimeSettings: loaded settings from database', { runtimeSettings });

        // Auto-detect current set if not configured
        if (!runtimeSettings.currentSetId) {
            try {
                const sets = await dbService.getLorcanaSetsAsync();
                const today = new Date();
                const releasedSets = sets
                    .filter((s) => new Date(s.releaseDate) <= today)
                    .sort((a, b) => new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime());
                if (releasedSets.length > 0) {
                    await updateRuntimeSettings({ currentSetId: releasedSets[0].id });
                    logger.info(`runtimeSettings: auto-detected currentSetId as ${releasedSets[0].id} (${releasedSets[0].setName})`);
                }
            } catch (error) {
                logger.warn('runtimeSettings: failed to auto-detect currentSetId', {
                    error: { message: (error as Error).message, stack: (error as Error).stack },
                });
            }
        }
    } catch (error) {
        logger.warn('runtimeSettings: failed to load from database; using defaults', {
            error: { message: (error as Error).message, stack: (error as Error).stack },
        });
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
    if (patch.gameFormatLastUpdatedAt !== undefined) {
        cleanedPatch.gameFormatLastUpdatedAt = patch.gameFormatLastUpdatedAt;
    }
    if (patch.currentSetId !== undefined) {
        cleanedPatch.currentSetId = patch.currentSetId;
    }

    const merged = { ...runtimeSettings, ...cleanedPatch };

    const parsed = RuntimeSettingsSchema.safeParse(merged);
    if (!parsed.success) {
        const message = parsed.error.issues.map((i) => i.message).join(', ');
        throw Object.assign(new Error(message || 'Invalid runtime settings'), { status: 400 });
    }

    runtimeSettings = parsed.data;
    const dbService = await getMongoDbServiceAsync();
    if (dbService) {
        try {
            await dbService.upsertServerSettingsAsync(runtimeSettings);
        } catch (error) {
            logger.error('runtimeSettings: failed to persist to database', {
                error: { message: (error as Error).message, stack: (error as Error).stack },
            });
        }
    } else {
        logger.warn('runtimeSettings: MongoDB service unavailable; settings not persisted');
    }

    logger.info('runtimeSettings: updated', { runtimeSettings });

    return runtimeSettings;
}

