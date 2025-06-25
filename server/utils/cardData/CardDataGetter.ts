import type { ICardDataJson, ICardMap, ICardMapEntry, ICardMapJson } from './CardDataInterfaces';
import * as Contract from '../../game/core/utils/Contract';

export abstract class CardDataGetter {
    public readonly cardMap: ICardMap;

    private readonly knownCardInternalNames: Set<string>;
    private readonly _playableCardTitles: string[];
    private readonly _setCodeMap: Map<string, string>;

    protected static readonly setCodeMapFileName = '_setCodeMap.json';
    protected static readonly cardMapFileName = '_cardMap.json';
    protected static readonly playableCardTitlesFileName = '_playableCardTitles.json';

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
    ) {
        this.cardMap = new Map<string, ICardMapEntry>();
        this.knownCardInternalNames = new Set<string>();

        for (const cardMapEntry of cardMapJson) {
            this.cardMap.set(cardMapEntry.id, cardMapEntry);
            this.knownCardInternalNames.add(cardMapEntry.internal_name);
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
}
