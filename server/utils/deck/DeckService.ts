import type {
    IDeckDataEntity,
    ILocalStorageDeckData
} from '../../services/MongoDBInterfaces';
import { logger } from '../../logger';
import type { User } from '../user/User';
import * as Contract from '../../game/core/utils/Contract';
// import { ScoreType } from './DeckInterfaces';
// import type { CardDataGetter } from '../cardData/CardDataGetter';
import { getMongoDbServiceAsync } from '../../services/MongoDBService';
import { type Role } from '../RoleUtils';
import type { DeckValidator } from './DeckValidator';
import type { IDecklistInternal, IInternalCardEntry } from './DeckInterfaces';
import { LorcanaGameFormat } from '../../LorcanaGameFormat';
import { getRuntimeSettings } from '../../runtimeSettings';

/**
 * Custom error class for HTTP errors with status codes
 */
class HttpError extends Error {
    public statusCode: number;
    public userMessage: string;

    public constructor(message: string, statusCode: number) {
        super(message);
        this.statusCode = statusCode;
        this.userMessage = message;
        this.name = 'HttpError';
    }
}

/**
 * Service class for handling deck-related operations
 */
export class DeckService {
    private dbServicePromise = getMongoDbServiceAsync();


    /**
     * Get all decks for a user with favorites first
     * @param userId The user ID
     * @returns Array of user decks with favorites first
     */
    public async getUserDecksAsync(userId: string, role: Role, deckValidator?: DeckValidator): Promise<ILocalStorageDeckData[]> {
        try {
            const dbService = await this.dbServicePromise;

            const serverGameFormatLastUpdatedAt = getRuntimeSettings().gameFormatLastUpdatedAt || undefined;
            // Get all decks for the user
            const decks = await dbService.getUserDecksAsync(userId, role);
            if (!decks || decks.length === 0) {
                return [];
            }

            const shouldRefreshLegality = Boolean(deckValidator && serverGameFormatLastUpdatedAt);

            const decksWithLegality = await Promise.all(decks.map(async (deckData) => {
                let gameFormats = deckData.deck.gameFormats || [];
                let lastTimeGameFormatUpdatedAt = deckData.lastTimeGameFormatUpdatedAt;

                const decklist: IDecklistInternal = {
                    deck: (deckData.deck.deckJSON || []) as IInternalCardEntry[],
                    deckID: deckData.id
                };

                const needsRefresh = shouldRefreshLegality && (!lastTimeGameFormatUpdatedAt || lastTimeGameFormatUpdatedAt < serverGameFormatLastUpdatedAt);

                if (needsRefresh && deckValidator) {
                    gameFormats = this.getLegalGameFormats(decklist, deckValidator);
                    lastTimeGameFormatUpdatedAt = serverGameFormatLastUpdatedAt;
                    try {
                        const deckOwnerId = deckData.deck.isBuiltInDeck ? undefined : deckData.userId;
                        await dbService.updateDeckGameFormatsAsync(deckOwnerId, deckData.id, gameFormats, lastTimeGameFormatUpdatedAt);
                    } catch (error) {
                        logger.error(`DeckService: Error updating game formats for deck ${deckData.id}`, { error: { message: error.message, stack: error.stack } });
                    }
                }

                return {
                    // Extract just the inner deck object which matches ILocalStorageDeckData
                    name: deckData.deck.name,
                    favourite: deckData.deck.favourite,
                    isBuiltInDeck: deckData.deck.isBuiltInDeck || false,
                    deckJSON: deckData.deck.deckJSON || [],
                    ink_colors: deckData.deck.ink_colors || [],
                    deckList: '', // Default empty string for deckList
                    deckID: deckData.id,
                    source: deckData.deck.source || 'Lorcana',
                    setCode: deckData.deck.setCode,
                    gameFormats,
                    lastTimeGameFormatUpdatedAt
                };
            }));

            return decksWithLegality;
        } catch (error) {
            logger.error(`Error retrieving decks for user ${userId}:`, { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }


    /**
     * Save a deck to the database, checking first if a deck with the same link already exists.
     * When deckValidator is provided and runtime settings have gameFormatLastUpdatedAt, legality is computed and stored.
     * @param deckData The deck data to save
     * @param user submitting user
     * @param deckValidator Optional validator to compute and store gameFormats on save
     * @returns Promise that resolves to the saved deck
     */
    public async saveDeckAsync(deckData: IDeckDataEntity, user: User, deckValidator?: DeckValidator): Promise<IDeckDataEntity> {
        try {
            // Make sure the deck has the required fields
            if (!deckData.userId || !deckData.deck) {
                throw new Error('Deck data is missing required fields "userId" and "deck"');
            }
            const dbService = await this.dbServicePromise;
            const serverGameFormatLastUpdatedAt = getRuntimeSettings().gameFormatLastUpdatedAt ?? undefined;

            // Check if a deck with this link id already exists for this user
            const deckId = deckData.userId + '-' + deckData.id;
            let updatedDeckData = null;
            const existingDeck = await dbService.getDeckAsync(user.getId(), deckId);
            if (deckId && existingDeck && !existingDeck.isDeleted) {
                // If the deck already exists and is not deleted, throw a 409 error
                logger.info(`DeckService: Deck with id ${deckId} already exists for user ${user.getUsername()}.`);
                throw new HttpError(
                    'Deck already exists',
                    409
                );
            }

            if (existingDeck && existingDeck.isDeleted) {
                // If the deck already exists and is deleted, undelete it.
                logger.info(`DeckService: Deck with id ${deckId} is deleted for user ${user.getUsername()}. Un deleting it.`);
                existingDeck.isDeleted = false;
                existingDeck.deck.name = deckData.deck.name;
                updatedDeckData = {
                    ...existingDeck,
                    updatedAt: new Date().toISOString()
                };
                updatedDeckData = this.enrichDeckWithGameFormats(updatedDeckData, deckValidator, serverGameFormatLastUpdatedAt);
                await dbService.saveDeckAsync(updatedDeckData);
                return updatedDeckData;
            }

            // If no existing deck with the same link, or no link provided, create a new deck
            const newDeckId = deckId;
            const createdAndUpdatedAt = new Date().toISOString();
            deckData.deck.favourite = false;
            updatedDeckData = {
                ...deckData,
                userId: user.getId(),
                id: newDeckId,
                isDeleted: false,
                createdAt: createdAndUpdatedAt,
                updatedAt: createdAndUpdatedAt
            };
            updatedDeckData = this.enrichDeckWithGameFormats(updatedDeckData, deckValidator, serverGameFormatLastUpdatedAt);

            // Save the new deck to the database
            await dbService.saveDeckAsync(updatedDeckData);
            logger.info(`DeckService: Saved new deck ${updatedDeckData.id} for user ${deckData.userId}`);
            return updatedDeckData;
        } catch (error) {
            logger.error(`Error saving deck for user ${user.getId()}:`, { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }

    private enrichDeckWithGameFormats(
        deck: IDeckDataEntity,
        deckValidator: DeckValidator | undefined,
        serverGameFormatLastUpdatedAt: string | undefined
    ): IDeckDataEntity {
        if (!deckValidator || !serverGameFormatLastUpdatedAt) {
            return deck;
        }
        const decklist: IDecklistInternal = {
            deck: (deck.deck.deckJSON || []) as IInternalCardEntry[],
            deckID: deck.id
        };
        const gameFormats = this.getLegalGameFormats(decklist, deckValidator);
        return {
            ...deck,
            deck: { ...deck.deck, gameFormats },
            lastTimeGameFormatUpdatedAt: serverGameFormatLastUpdatedAt
        };
    }

    private getLegalGameFormats(decklist: IDecklistInternal, deckValidator: DeckValidator): LorcanaGameFormat[] {
        const legalFormats: LorcanaGameFormat[] = [];
        for (const format of Object.values(LorcanaGameFormat)) {
            const validation = deckValidator.validateInternalDeck(decklist, format);
            const isLegal = Object.keys(validation).length === 0;
            if (isLegal) {
                legalFormats.push(format);
            }
        }
        return legalFormats;
    }

    // /**
    //  * Toggle the favorite status of a deck
    //  * @param userId User ID
    //  * @param deckId Deck ID
    //  * @param isFavorite Whether the deck should be marked as favorite
    //  * @returns Promise resolving to true if successful, false otherwise
    //  */
    // public async toggleDeckFavoriteAsync(userId: string, deckId: string, isFavorite: boolean): Promise<IDeckDataEntity> {
    //     Contract.assertTrue(userId && deckId && isFavorite != null, `userId ${userId} or deckId ${deckId} or isFavorite ${isFavorite} doesn't exist`);
    //     try {
    //         const dbService = await this.dbServicePromise;
    //         // Get the deck using our flexible lookup method
    //         const deck = await this.getDeckByIdAsync(userId, deckId);

    //         // If not found, return false
    //         if (!deck) {
    //             logger.error(`DeckService: Deck ${deckId} not found for user ${userId} when trying to toggle favorite`);
    //             throw new Error(`DeckService: Deck ${deckId} not found for user ${userId} when trying to toggle favorite`);
    //         }

    //         // Update the favorite status
    //         deck.favourite = isFavorite;

    //         // Save the updated deck
    //         await dbService.saveDeckAsync(deck);

    //         logger.info(`DeckService: Successfully ${isFavorite ? 'added' : 'removed'} deck ${deckId} as favorite for user ${userId}`);
    //         return deck;
    //     } catch (error) {
    //         logger.error(`DeckService: Error toggling favorite for deck ${deckId}, user ${userId}:`, { error: { message: error.message, stack: error.stack } });
    //         throw error;
    //     }
    // }

    /**
     * Delete multiple decks for a user
     * @param userId The user ID
     * @param deckId Array of deck IDs to delete
     * @returns Promise that resolves to an array of successfully deleted deck IDs
     */
    public async deleteDeckAsync(userId: string, deckId: string) {
        try {
            const dbService = await this.dbServicePromise;
            Contract.assertTrue(
                userId && deckId.length > 0,
                `DeckService: Invalid parameters for delete operation. userId: ${userId}, deckId: ${deckId}`
            );
            // Verify the deck belongs to this user before deleting
            const deck = await dbService.getDeckAsync(userId, deckId);
            if (!deck) {
                logger.error(`DeckService: Deck ${deckId} not found for user ${userId}`);
                return null;
            }

            // Delete the deck
            await dbService.deleteDeckAsync(userId, deckId);
            logger.info(`DeckService: Successfully deleted deck ${deckId} for user ${userId}`);
            return deck.id;
        } catch (error) {
            logger.error(`DeckService: Error deleting deck ${deckId} for user ${userId}:`, { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }

    /**
     * Soft delete a deck for a user by setting isDeleted to true
     * @param userId The user ID
     * @param deckId The deck ID to soft delete
     * @returns Promise that resolves to the deck ID if successful, null if deck not found
     */
    public async softDeleteDeckAsync(userId: string, deckId: string): Promise<string | null> {
        try {
            const dbService = await this.dbServicePromise;
            Contract.assertTrue(
                userId && deckId.length > 0,
                `DeckService: Invalid parameters for soft delete operation. userId: ${userId}, deckId: ${deckId}`
            );

            // Verify the deck belongs to this user before soft deleting
            const deck = await dbService.getDeckAsync(userId, deckId);
            if (!deck) {
                logger.error(`DeckService: Deck ${deckId} not found for user ${userId}`);
                return null;
            }

            // Check if the deck is already soft deleted
            if (deck.isDeleted) {
                logger.error(`DeckService: Deck ${deckId} is already deleted for user ${userId}`);
                return null;
            }

            // Mark the deck as deleted
            const deletedAt = new Date().toISOString();
            const updatedDeck: IDeckDataEntity = {
                ...deck,
                isDeleted: true,
                updatedAt: deletedAt,
                lastTimeDeletedAt: deletedAt
            };

            // Save the updated deck
            await dbService.saveDeckAsync(updatedDeck);
            logger.info(`DeckService: Successfully soft deleted deck ${deckId} for user ${userId}`);
            return deck.id;
        } catch (error) {
            logger.error(`DeckService: Error soft deleting deck ${deckId} for user ${userId}:`, { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }


    /**
     * Get a deck by its ID
     * @param userId User ID
     * @param deckId Deck ID, deckID to search for
     * @returns Promise that resolves to the deck data if found, null otherwise
     */
    public async getDeckByIdAsync(userId: string, deckId: string): Promise<ILocalStorageDeckData | null> {
        try {
            const dbService = await this.dbServicePromise;
            // First, try direct lookup by ID
            const deck = await dbService.getDeckAsync(userId, deckId);

            // If found directly, return it
            if (deck) {
                return {
                    name: deck.deck.name,
                    favourite: deck.deck.favourite,
                    isBuiltInDeck: deck.deck.isBuiltInDeck || false,
                    deckJSON: deck.deck.deckJSON || [],
                    ink_colors: deck.deck.ink_colors || [],
                    gameFormats: deck.deck.gameFormats || [],
                    deckList: '', // Default empty string for deckList
                    deckID: deck.id,
                    source: deck.deck.source || 'Lorcana',
                    setCode: deck.deck.setCode
                };
            }
            return null;
        } catch (error) {
            logger.error(`Error getting deck by ID ${deckId} for user ${userId}:`, { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }
}