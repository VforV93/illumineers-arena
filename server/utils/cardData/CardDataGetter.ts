import type { ICardDataJson, ICardMap, ICardMapEntry, ICardMapJson, ICardRarityMap, ICardRarityMapJson } from './CardDataInterfaces';
import * as Contract from '../../game/core/utils/Contract';

export abstract class CardDataGetter {
    public readonly cardMap: ICardMap;
    public readonly cardRarityMap: ICardRarityMap;

    private readonly knownCardInternalNames: Set<string>;
    private readonly _playableCardTitles: string[];
    private readonly _setCodeMap: Map<string, string>;

    protected static readonly setCodeMapFileName = '_setCodeMap.json';
    protected static readonly cardMapFileName = '_cardMap.json';
    protected static readonly playableCardTitlesFileName = '_playableCardTitles.json';
    protected static readonly cardMapRarityFileName = '_cardMapRarity.json';

    public get cardIds(): string[] {
        return Array.from(this.cardMap.keys());
    }

    public get playableCardTitles(): string[] {
        return this._playableCardTitles;
    }

    public get setCodeMap(): Map<string, string> {
        return this._setCodeMap;
    }

    public constructor(
        cardMapJson: ICardMapJson,
        playableCardTitles: string[],
        setCodeMap: Record<string, string>,
        cardRarityMapJson: ICardRarityMapJson
    ) {
        this.cardMap = new Map<string, ICardMapEntry>();
        this.knownCardInternalNames = new Set<string>();

        for (const cardMapEntry of cardMapJson) {
            this.cardMap.set(cardMapEntry.id, cardMapEntry);
            this.knownCardInternalNames.add(cardMapEntry.internal_name);
        }

        this.cardRarityMap = new Map();
        for (const rarityEntry of cardRarityMapJson) {
            this.cardRarityMap.set(rarityEntry.id, rarityEntry);
        }

        this._playableCardTitles = playableCardTitles;
        this._setCodeMap = new Map(Object.entries(setCodeMap));
    }

    protected abstract getCardInternalAsync(relativePath: string): Promise<ICardDataJson>;
    protected abstract getRelativePathFromInternalName(internalName: string): string;

    protected getInternalName(id: string) {
        const internal_name = this.cardMap.get(id)?.internal_name;
        Contract.assertNotNullLike(internal_name, `Card ${id} not found in card map`);
        return internal_name;
    }

    protected checkInternalName(internalName: string) {
        Contract.assertTrue(this.knownCardInternalNames.has(internalName), `Card ${internalName} not found in card map`);
    }

    protected getInternalNameFromSetCode(setCode: string) {
        const id = this.setCodeMap.get(setCode);
        Contract.assertNotNullLike(setCode, `Card ${setCode} not found in card map`);

        return this.getInternalName(id);
    }

    public getCardAsync(id: string): Promise<ICardDataJson> {
        const relativePath = this.getRelativePathFromInternalName(this.getInternalName(id));
        return this.getCardInternalAsync(relativePath);
    }

    public getCardByNameAsync(internalName: string): Promise<ICardDataJson> {
        this.checkInternalName(internalName);
        return this.getCardInternalAsync(this.getRelativePathFromInternalName(internalName));
    }

    public getCardBySetCodeAsync(setCode: string): Promise<ICardDataJson> {
        const relativePath = this.getRelativePathFromInternalName(this.getInternalNameFromSetCode(setCode));
        return this.getCardInternalAsync(relativePath);
    }

    /**
     * Get all rarity mappings for cards with alternative arts
     * @returns Array of all card rarity mappings
     */
    public getAllRarityMappings(): ICardRarityMapJson {
        return Array.from(this.cardRarityMap.values());
    }

    /**
     * Get rarity mapping for a specific card
     * @param cardId The card ID to look up
     * @returns Rarity mapping entry or undefined
     */
    public getRarityMapping(cardId: string) {
        return this.cardRarityMap.get(cardId);
    }

    /**
     * Get alternative art IDs for a card with their rarities
     * @param cardId The card ID to look up
     * @returns Array of alternative arts or empty array
     */
    public getAlternativeArts(cardId: string) {
        const mapping = this.cardRarityMap.get(cardId);
        return mapping?.alternativeArts || [];
    }

    /**
     * Check if a card has alternative art versions
     * @param cardId The card ID to check
     * @returns True if the card has alternative arts
     */
    public hasAlternativeArts(cardId: string): boolean {
        const mapping = this.cardRarityMap.get(cardId);
        return mapping?.alternativeArts.length > 0;
    }

    /**
     * Get all card IDs that have alternative arts
     * @returns Array of card IDs
     */
    public getCardsWithAlternativeArts(): string[] {
        return Array.from(this.cardRarityMap.keys());
    }
}
