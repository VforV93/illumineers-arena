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

    /**
     * Toggle the favorite status of a deck
     * @param userId User ID
     * @param deckId Deck ID
     * @param isFavorite Whether the deck should be marked as favorite
     */
    public async toggleDeckFavoriteAsync(userId: string, deckId: string, isFavorite: boolean): Promise<void> {
        try {
            Contract.assertTrue(userId != null && deckId != null && isFavorite != null, `userId ${userId} or deckId ${deckId} or isFavorite ${isFavorite} doesn't exist`);
            const dbService = await this.dbServicePromise;
            const deckEntity = await dbService.getDeckAsync(userId, deckId);

            if (!deckEntity) {
                throw new Error(`Deck ${deckId} not found for user ${userId}`);
            }

            if (deckEntity.isDeleted) {
                throw new Error(`Deck ${deckId} is already deleted for user ${userId}`);
            }

            if (deckEntity.deck.isBuiltInDeck) {
                throw new Error('Cannot toggle favourite on built-in decks');
            }

            deckEntity.deck.favourite = isFavorite;
            deckEntity.updatedAt = new Date().toISOString();
            await dbService.saveDeckAsync(deckEntity);

            logger.info(`DeckService: Successfully ${isFavorite ? 'added' : 'removed'} deck ${deckId} as favourite for user ${userId}`);
        } catch (error) {
            logger.error(`DeckService: Error toggling favourite for deck ${deckId}, user ${userId}:`, { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }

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

            // Verify the deck belongs to this user before soft deleting. getDeckAsync also falls back
            // to shared built-in decks, which must not be modified on behalf of a single user.
            const deck = await dbService.getDeckAsync(userId, deckId);
            if (!deck || deck.userId !== userId) {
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
     * Edit a deck. Id is derived from the card list (same as Add deck):
     * - Same cards, only name changed: update name in place, same id.
     * - Same cards, same name: throw "Deck already exists" (no changes).
     * - Cards changed: new content id; create new deck with that id, soft-delete old deck.
     *
     * @param userId User ID
     * @param deckId Current deck id (composite userId-contentId)
     * @param payload New name, deckJSON (card list), contentDeckId (computed by client from card list), and optional ink_colors
     * @param deckValidator Optional validator to compute and store gameFormats (same as saveDeckAsync)
     * @returns Promise that resolves to the updated or new deck entity; null if deck not found or deleted; throws HttpError 409 when no changes or duplicate deck
     */
    public async editDeckAsync(
        userId: string,
        deckId: string,
        payload: { name: string; deckJSON: Record<string, unknown>[]; contentDeckId: string; ink_colors?: string[] },
        deckValidator?: DeckValidator
    ): Promise<IDeckDataEntity | null> {
        try {
            const dbService = await this.dbServicePromise;
            const serverGameFormatLastUpdatedAt = getRuntimeSettings().gameFormatLastUpdatedAt ?? undefined;
            Contract.assertTrue(
                userId && deckId?.length > 0,
                `DeckService: Invalid parameters for edit. userId: ${userId}, deckId: ${deckId}`
            );
            Contract.assertTrue(
                typeof payload.contentDeckId === 'string' && payload.contentDeckId.length > 0,
                'DeckService: contentDeckId (computed from deck list) is required'
            );

            // getDeckAsync also falls back to shared built-in decks; only the owner may edit a deck.
            const deck = await dbService.getDeckAsync(userId, deckId);
            if (!deck || deck.userId !== userId) {
                logger.error(`DeckService: Deck ${deckId} not found for user ${userId}`);
                return null;
            }
            if (deck.isDeleted) {
                logger.error(`DeckService: Deck ${deckId} is already deleted for user ${userId}`);
                return null;
            }

            const deckJSON = payload.deckJSON ?? deck.deck.deckJSON ?? [];
            const newFullId = userId + '-' + payload.contentDeckId;
            const ink_colors = Array.isArray(payload.ink_colors) && payload.ink_colors.length > 0
                ? payload.ink_colors
                : (deck.deck.ink_colors ?? []);

            // Same deck (same card list) – update name in place or error if nothing changed
            if (newFullId === deckId) {
                const nameUnchanged = payload.name.trim() === (deck.deck.name ?? '').trim();
                if (nameUnchanged) {
                    throw new HttpError('No changes to save.', 409);
                }
                const updatedDeck: IDeckDataEntity = {
                    ...deck,
                    deck: {
                        ...deck.deck,
                        name: payload.name.trim(),
                        deckJSON,
                        ink_colors
                    },
                    updatedAt: new Date().toISOString()
                };
                const enrichedUpdated = this.enrichDeckWithGameFormats(updatedDeck, deckValidator, serverGameFormatLastUpdatedAt);
                await dbService.saveDeckAsync(enrichedUpdated);
                logger.info(`DeckService: Updated deck ${deckId} name for user ${userId}`);
                return enrichedUpdated;
            }

            // Cards changed – new content id
            const existingNew = await dbService.getDeckAsync(userId, newFullId);
            if (existingNew && !existingNew.isDeleted) {
                throw new HttpError('Deck already exists.', 409);
            }

            const now = new Date().toISOString();
            const newDeck: IDeckDataEntity = {
                id: newFullId,
                userId,
                deck: {
                    name: payload.name.trim(),
                    favourite: deck.deck.favourite,
                    isBuiltInDeck: false,
                    source: deck.deck.source || 'Lorcana',
                    deckJSON,
                    ink_colors
                },
                isDeleted: false,
                createdAt: now,
                updatedAt: now
            };

            const enrichedNew = this.enrichDeckWithGameFormats(newDeck, deckValidator, serverGameFormatLastUpdatedAt);
            await dbService.saveDeckAsync(enrichedNew);
            logger.info(`DeckService: Created new deck ${newFullId} for edit of ${deckId} (user ${userId})`);

            try {
                await this.softDeleteDeckAsync(userId, deckId);
            } catch (softDeleteError) {
                logger.error(
                    `DeckService: Failed to soft-delete old deck ${deckId} after creating ${newFullId}; new deck was saved.`,
                    { error: (softDeleteError as Error).message }
                );
            }

            return enrichedNew;
        } catch (error) {
            if (error instanceof HttpError) {
                throw error;
            }
            logger.error(`DeckService: Error editing deck ${deckId} for user ${userId}:`, { error: { message: (error as Error).message, stack: (error as Error).stack } });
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
                    setCode: deck.deck.setCode,
                    isDeleted: deck.isDeleted ?? false
                };
            }
            return null;
        } catch (error) {
            logger.error(`Error getting deck by ID ${deckId} for user ${userId}:`, { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }
}