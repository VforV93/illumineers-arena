import type { ICardDataJson, ICardMap, ICardMapEntry, ICardMapJson, ICardVariantsMap, ICardVariantsMapJson, IConstructedLegalityCardMap, IConstructedLegalityCardMapEntry, IConstructedLegalityCardMapJson } from './CardDataInterfaces';
import * as Contract from '../../game/core/utils/Contract';

export abstract class CardDataGetter {
    public readonly cardMap: ICardMap;
    public readonly cardVariantsMap: ICardVariantsMap;

    private readonly knownCardInternalNames: Set<string>;
    private readonly _playableCardTitles: string[];
    private readonly _setCodeMap: Map<string, string>;
    private readonly _constructedLegalityCardMap: Map<string, IConstructedLegalityCardMapEntry>;

    protected static readonly setCodeMapFileName = '_setCodeMap.json';
    protected static readonly cardMapFileName = '_cardMap.json';
    protected static readonly constructedLegalityCardMapFileName = '_constructedLegalityCardMap.json';
    protected static readonly playableCardTitlesFileName = '_playableCardTitles.json';
    protected static readonly cardMapVariantsFileName = '_cardMapVariants.json';

    public get cardIds(): string[] {
        return Array.from(this.cardMap.keys());
    }

    public get playableCardTitles(): string[] {
        return this._playableCardTitles;
    }

    public get setCodeMap(): Map<string, string> {
        return this._setCodeMap;
    }

    public get constructedLegalityCardMap(): IConstructedLegalityCardMap {
        return this._constructedLegalityCardMap;
    }

    public constructor(
        cardMapJson: ICardMapJson,
        constructedLegalityCardMapJson: IConstructedLegalityCardMapJson,
        playableCardTitles: string[],
        setCodeMap: Record<string, string>,
        cardVariantsMapJson: ICardVariantsMapJson
    ) {
        this.cardMap = new Map<string, ICardMapEntry>();
        this._constructedLegalityCardMap = new Map<string, IConstructedLegalityCardMapEntry>();
        this.knownCardInternalNames = new Set<string>();

        for (const cardMapEntry of cardMapJson) {
            this.cardMap.set(cardMapEntry.id, cardMapEntry);
            this.knownCardInternalNames.add(cardMapEntry.internal_name);
        }

        for (const constructedLegalityCardMapEntry of constructedLegalityCardMapJson) {
            this._constructedLegalityCardMap.set(constructedLegalityCardMapEntry.internal_name, constructedLegalityCardMapEntry);
        }

        this.cardVariantsMap = new Map();
        for (const variantsEntry of cardVariantsMapJson) {
            this.cardVariantsMap.set(variantsEntry.id, variantsEntry);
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
     * Get all variants mappings for cards with alternative arts
     * @returns Array of all card variants mappings
     */
    public getAllVariantsMappings(): ICardVariantsMapJson {
        return Array.from(this.cardVariantsMap.values());
    }

    /**
     * Get variants mapping for a specific card
     * @param cardId The card ID to look up
     * @returns Variants mapping entry or undefined
     */
    public getVariantsMapping(cardId: string) {
        return this.cardVariantsMap.get(cardId);
    }

    /**
     * Get alternative card IDs for a card with their variants
     * @param cardId The card ID to look up
     * @returns Array of variants or empty array
     */
    public getVariants(cardId: string) {
        const mapping = this.cardVariantsMap.get(cardId);
        return mapping?.variants || [];
    }

    /**
     * Check if a card has alternative art versions
     * @param cardId The card ID to check
     * @returns True if the card has alternative arts
     */
    public hasVariants(cardId: string): boolean {
        const mapping = this.cardVariantsMap.get(cardId);
        return mapping?.variants.length > 0;
    }

    /**
     * Get all card IDs that have alternative arts
     * @returns Array of card IDs
     */
    public getCardsWithVariants(): string[] {
        return Array.from(this.cardVariantsMap.keys());
    }
}
