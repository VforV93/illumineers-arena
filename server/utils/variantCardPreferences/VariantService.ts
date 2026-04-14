import { logger } from '../../logger';
import { getMongoDbServiceAsync } from '../../services/MongoDBService';
import type { Rarity, VariantCardEffect } from '../../game/core/Constants';
import type { IUserVariantPreferences } from './VariantInterfaces';

/**
 * Service class for handling variant card preference operations
 */
export class VariantService {
    private dbServicePromise = getMongoDbServiceAsync();

    /**
     * Save a user's variant card preference
     * @param userId The user ID
     * @param cardId The base card ID
     * @param variantCardId The variant card ID
     * @param rarity The rarity of the variant
     * @returns Promise that resolves when the preference is saved
     */
    public async saveVariantPreferenceAsync(
        userId: string,
        cardId: string,
        variantCardId: string,
        rarity: Rarity,
        effect: VariantCardEffect | undefined
    ): Promise<void> {
        try {
            const dbService = await this.dbServicePromise;

            if (!dbService) {
                throw new Error('MongoDB service not available');
            }

            await dbService.updateVariantCardPreferencesAsync(userId, cardId, variantCardId, rarity, effect);

            logger.info(`VariantService: User ${userId} saved variant preference for card ${cardId} -> ${variantCardId} (${rarity})`);
        } catch (error) {
            logger.error(`VariantService: Error saving variant preference for user ${userId}:`, {
                error: { message: error.message, stack: error.stack }
            });
            throw error;
        }
    }

    /**
     * Get all variant card preferences for a user
     * @param userId The user ID
     * @returns Promise that resolves to the user's variant preferences
     */
    public async getUserVariantPreferencesAsync(userId: string): Promise<IUserVariantPreferences> {
        try {
            const dbService = await this.dbServicePromise;

            if (!dbService) {
                throw new Error('MongoDB service not available');
            }

            const preferencesList = await dbService.getVariantCardPreferencesAsync(userId);

            // Return preferences or default structure if none exist
            return {
                userId: userId,
                list: preferencesList
            };
        } catch (error) {
            logger.error(`VariantService: Error retrieving variant preferences for user ${userId}:`, {
                error: { message: error.message, stack: error.stack }
            });
            throw error;
        }
    }
}

