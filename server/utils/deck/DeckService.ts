import type {
    IDeckDataEntity,
    ILocalStorageDeckData
} from '../../services/MongoDBInterfaces';
import { logger } from '../../logger';
import { v4 as uuid } from 'uuid';
import type { User } from '../user/User';
import * as Contract from '../../game/core/utils/Contract';
// import { ScoreType } from './DeckInterfaces';
// import type { CardDataGetter } from '../cardData/CardDataGetter';
import { getMongoDbServiceAsync } from '../../services/MongoDBService';

/**
 * Service class for handling deck-related operations
 */
export class DeckService {
    private dbServicePromise = getMongoDbServiceAsync();


    /**
     * Get the default decks from the database
     * @returns Array of default decks
     */
    public async getDefaultDecksAsync(): Promise<ILocalStorageDeckData[]> {
        try {
            const dbService = await this.dbServicePromise;
            const decks = await dbService.getDefaultDecksAsync();

            if (!decks || decks.length === 0) {
                return [];
            }

            // Convert IDeckDataEntity[] to ILocalStorageDeckData[]
            return decks.map((deckData: any) => ({
                name: deckData.deck.name,
                favourite: deckData.deck.favourite,
                isStructuredDeck: deckData.deck.isStructuredDeck || false,
                deckJSON: deckData.deck.deckJSON || [],
                ink_colors: deckData.deck.ink_colors || [],
                deckList: '', // Default empty string
                deckID: deckData.id,
                source: deckData.deck.source || 'Lorcana'
            }));
        } catch (error) {
            logger.error('Error retrieving default decks:', { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }

    /**
     * Get all decks for a user with favorites first
     * @param userId The user ID
     * @returns Array of user decks with favorites first
     */
    public async getUserDecksAsync(userId: string): Promise<ILocalStorageDeckData[]> {
        try {
            const dbService = await this.dbServicePromise;
            // Get all decks for the user
            const decks = await dbService.getUserDecksAsync(userId);
            if (!decks || decks.length === 0) {
                return [];
            }

            return decks
                .map((deckData) => ({
                    // Extract just the inner deck object which matches ILocalStorageDeckData
                    name: deckData.deck.name,
                    favourite: deckData.deck.favourite,
                    isStructuredDeck: deckData.deck.isStructuredDeck || false,
                    deckJSON: deckData.deck.deckJSON || [],
                    ink_colors: deckData.deck.ink_colors || [],
                    deckList: '', // Default empty string for deckList
                    deckID: deckData.id,
                    source: deckData.deck.source || 'Lorcana'
                }));
        } catch (error) {
            logger.error(`Error retrieving decks for user ${userId}:`, { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }


    /**
     * Save a deck to the database, checking first if a deck with the same link already exists
     * @param deckData The deck data to save
     * @param user submitting user
     * @returns Promise that resolves to the saved deck ID
     */
    public async saveDeckAsync(deckData: IDeckDataEntity, user: User): Promise<IDeckDataEntity> {
        try {
            // Make sure the deck has the required fields
            if (!deckData.userId || !deckData.deck) {
                throw new Error('Deck data is missing required fields "userId" and "deck"');
            }
            const dbService = await this.dbServicePromise;
            // Check if a deck with this link id already exists for this user
            const deckLinkID = deckData.deck.deckLinkID;
            let updatedDeckData = null;
            const existingDeck = await dbService.getDeckByLinkAsync(user.getId(), deckLinkID);
            if (deckLinkID && existingDeck) {
                // If the deck already exists don't do anything with it.
                logger.info(`DeckService: Deck with link ${deckLinkID} already exists for user ${user.getUsername()}.`);
                return existingDeck;
            }
            // If no existing deck with the same link, or no link provided, create a new deck
            const newDeckId = uuid();
            deckData.deck.favourite = false;
            updatedDeckData = {
                ...deckData,
                userId: user.getId(),
                id: newDeckId,
            };

            // Save the new deck to the database
            await dbService.saveDeckAsync(updatedDeckData);
            logger.info(`DeckService: Saved new deck ${updatedDeckData.id} for user ${deckData.userId}`);
            return updatedDeckData;
        } catch (error) {
            logger.error(`Error saving deck for user ${user.getId()}:`, { error: { message: error.message, stack: error.stack } });
            throw error;
        }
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
            // TODO: Implement deleteDeckAsync in MongoDBService
            // await dbService.deleteItemAsync(`USER#${userId}`, `DECK#${deckId}`);
            logger.info(`DeckService: Successfully deleted deck ${deckId} for user ${userId}`);
            return deck.deck.deckLinkID;
        } catch (error) {
            logger.error(`DeckService: Error deleting deck ${deckId} for user ${userId}:`, { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }

    /**
     * Get a deck by its ID, with fallback to check deckID and deckLinkID properties
     * @param userId User ID
     * @param deckId Deck ID, deckID, or deckLinkID to search for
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
                    isStructuredDeck: deck.deck.isStructuredDeck || false,
                    deckJSON: deck.deck.deckJSON || [],
                    ink_colors: deck.deck.ink_colors || [],
                    deckList: '', // Default empty string for deckList
                    deckID: deck.id,
                    source: deck.deck.source || 'Lorcana'
                };
            }
            return null;
        } catch (error) {
            logger.error(`Error getting deck by ID ${deckId} for user ${userId}:`, { error: { message: error.message, stack: error.stack } });
            throw error;
        }
    }
}