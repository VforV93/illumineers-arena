import type { IOngoingEffectSourceState } from '../ongoingEffect/OngoingEffectSource';
import type { ICardDataJson } from '../../../utils/cardData/CardDataInterfaces';
import { EffectName, RelativePlayer, type CardType } from '../Constants';
import type { KeywordInstance } from '../ability/KeywordInstance';
import type { KeywordName, Subtype } from '../Constants';
import { ZoneName } from '../Constants';
import * as Contract from '../utils/Contract';
import type { IConstantAbility } from '../ongoingEffect/IConstantAbility';
import { OngoingEffectSource } from '../ongoingEffect/OngoingEffectSource';
import { getPrintedAttributesOverride } from '../ongoingEffect/effectImpl/PrintedAttributesOverride';
import * as KeywordHelpers from '../ability/KeywordHelpers';
import type { Zone } from '../../Interfaces';
import type { GameObjectRef } from '../GameObjectBase';
import * as EnumHelpers from '../utils/EnumHelpers';
import type { IPlayableCard } from './baseClasses/PlayableCard';

export interface ICardState extends IOngoingEffectSourceState {
    facedown: boolean;
    hiddenForController: boolean;
    hiddenForOpponent: boolean;

    id: string;  // TODO: move this
    // controllerRef: GameObjectRef<Player>;  TODO: to be implemented

    zone: GameObjectRef<Zone> | null;
    // movedFromZone: ZoneName | null;
    nextAbilityIdx: number;
}


// TODO: move to Interfaces.ts
export interface ISetId {
    set: string;
    number: number;
}

/**
 * The base class for all card types. Any shared properties among all cards will be present here.
 *
 * To access properties / methods of specific subclass types, use check methods such as {@link Card.isUnit}
 * or {@link Card.canBeExhausted} to confirm that the card has the expected properties and then cast
 * to the specific card type or one of the union types in `CardTypes.js` as needed.
 */
export class Card<T extends ICardState = ICardState> extends OngoingEffectSource<T> {
    public static checkHasNonKeywordRulesText(cardData: ICardDataJson) {
        const rulesText = cardData.rules_text;
        if (rulesText !== null && rulesText !== '') {
            return true;
        }

        // all the keywards require explicit implementation TODO: maybe some not!!!
        const abilities = cardData.abilities;
        if (abilities !== null || abilities ? abilities.length : [].length !== 0) {
            return true;
        }

        return false;
    }

    // Aspect not used!
    protected readonly _backSideTitle?: string;
    protected readonly _internalName: string;
    protected readonly _subtitle?: string;
    protected readonly _title: string;
    protected readonly _id: string;
    protected readonly _unique: boolean;
    protected readonly _printedType: CardType;

    protected readonly canBeUpgrade: boolean;
    protected readonly hasNonKeywordAbilityText: boolean;
    protected readonly hasImplementationFile: boolean;
    protected readonly printedKeywords: KeywordInstance[];
    protected readonly printedSubtypes: Set<Subtype>;
    protected readonly backsidePrintedSubtypes: Set<Subtype>;

    // protected actionAbilities: ActionAbility[] = [];
    protected constantAbilities: IConstantAbility[] = [];
    protected disableWhenDefeatedCheck = false;
    protected disableOnAttackCheck = false;
    protected disableWhenPlayedCheck = false;
    protected disableWhenPlayedUsingSmuggleCheck = false;

    // protected triggeredAbilities: TriggeredAbility[] = [];

    // protected get hiddenForController() {
    //     return this.state.hiddenForController;
    // }

    // protected get hiddenForOpponent() {
    //     return this.state.hiddenForOpponent;
    // }

    // protected get movedFromZone() {
    //     return this.state.movedFromZone;
    // }

    // protected set movedFromZone(value: ZoneName | null) {
    //     this.state.movedFromZone = value;
    // }

    // eslint-disable-next-line @typescript-eslint/class-literal-property-style
    protected get overrideNotImplemented(): boolean {
        return false;
    }

    protected get printedType(): CardType {
        // if (this.hasOngoingEffect(EffectName.PrintedAttributesOverride)) {
        //     const override = getPrintedAttributesOverride('printedType', this.getOngoingEffectValues(EffectName.PrintedAttributesOverride));
        //     if (override != null) {
        //         return override;
        //     }
        // }

        return this._printedType;
    }

    // ******************************************** PROPERTY GETTERS ********************************************
    // public get aspects(): Aspect[] {
    //     if (this.hasOngoingEffect(EffectName.PrintedAttributesOverride)) {
    //         const override = getPrintedAttributesOverride('aspects', this.getOngoingEffectValues(EffectName.PrintedAttributesOverride));
    //         if (override != null) {
    //             return override;
    //         }
    //     }

    //     return this._aspects;
    // }

    // public get backSideAspects(): Aspect[] {
    //     return this._backSideAspects;
    // }

    public get backSideTitle(): string {
        return this._backSideTitle;
    }

    public get controller(): any {  // : Player
        // return this.game.gameObjectManager.get(this.state.controllerRef);
        return null;
    }

    protected set controller(value: any) {  // : Player
        // this.state.controllerRef = value.getRef();
    }

    // public get facedown(): boolean {
    //     return false;  // this.state.facedown;
    // }
    public readonly facedown = false;

    public get internalName(): string {
        return this._internalName;
    }

    public get keywords(): KeywordInstance[] {
        return this.getKeywords();
    }

    public get subtitle(): string {
        // if (this.hasOngoingEffect(EffectName.PrintedAttributesOverride)) {
        //     const override = getPrintedAttributesOverride('subtitle', this.getOngoingEffectValues(EffectName.PrintedAttributesOverride));
        //     if (override != null) {
        //         return override;
        //     }
        // }

        return this._subtitle;
    }

    public get title(): string {
        // if (this.hasOngoingEffect(EffectName.PrintedAttributesOverride)) {
        //     const override = getPrintedAttributesOverride('title', this.getOngoingEffectValues(EffectName.PrintedAttributesOverride));
        //     if (override != null) {
        //         return override;
        //     }
        // }

        return this._title;
    }

    public get unique(): boolean {
        return this._unique;
    }

    /** @deprecated use title instead**/
    public override get name() {
        return this.title;
    }

    public get setId(): ISetId {
        return this.cardData.set_id;
    }

    public get subtypes(): Set<Subtype> {
        return this.getSubtypes();
    }

    public get type(): CardType {
        return this.getType();
    }

    /** This method is needed due to a bug in TypeScript with mix-ins and getters */
    protected getType(): CardType {
        return this.printedType;
    }

    public get zone(): Zone | null {
        return this.state.zone ? this.game.gameObjectManager.get(this.state.zone) : null;
    }

    protected set zone(zone: Zone | null) {
        this.state.zone = zone?.getRef();
    }

    public get zoneName(): any {  // : ZoneName
        return this.zone?.name;
    }

    public get isImplemented(): boolean {
        // We consider a card "implemented" if it doesn't require any implementation
        return !this.overrideNotImplemented && (!this.hasNonKeywordAbilityText || this.hasImplementationFile);
    }

    // *********************************************** CONSTRUCTOR ***********************************************
    public constructor(
        public readonly owner: any,
        private readonly cardData: ICardDataJson
    ) {
        super(owner.game, cardData.name);
        this.validateCardData(cardData);

        const implementationId = this.getImplementationId();
        this.hasImplementationFile = implementationId !== null;
        if (implementationId) {
            this.validateImplementationId(implementationId, cardData);
        }

        this.hasNonKeywordAbilityText = Card.checkHasNonKeywordRulesText(cardData);

        this._internalName = cardData.internal_name;
        this._subtitle = cardData.subtitle === '' ? null : cardData.subtitle;
        this._title = cardData.name;

        this.id = cardData.id;
        // this.canBeUpgrade = cardData.upgradeHp != null && cardData.upgradePower != null;
        // this.printedSubtype = new Set(EnumHelpers.checkConvertToEnum(cardData.traits, Subtype));
        // this.backsidePrintedSubtype = new Set(EnumHelpers.checkConvertToEnum(cardData.backSideTraits, Subtype));

        // // TODO: add validation that if the card has the Piloting trait, the right cardData properties are set
        // this.printedKeywords = KeywordHelpers.parseKeywords(
        //     this,
        //     cardData.keywords,
        //     this.printedType === CardType.Leader ? cardData.deployBox : cardData.text,
        //     cardData.pilotText
        // );

        // // repeat keyword parsing for pilot ability text if present
        // if (this.printedType === CardType.Leader) {
        //     this.printedKeywords.push(
        //         ...KeywordHelpers.parseKeywords(
        //             this,
        //             cardData.keywords,
        //             cardData.text,
        //             cardData.pilotText
        //         )
        //     );
        // }

        this.setupStateWatchers(this.owner.game.stateWatcherRegistrar);
        this.initializeStateForAbilitySetup();
    }


    // ******************************************* ABILITY GETTERS *******************************************
    // /**
    //  * `SWU 7.2.1`: An action ability is an ability indicated by the bolded word “Action.” Most action
    //  * abilities have a cost in brackets that must be paid in order to use the ability.
    //  */
    // public getActionAbilities(): ActionAbility[] {
    //     const deduplicatedActionAbilities: ActionAbility[] = [];

    //     // Add any gained action abilities, deduplicating by any identical gained action abilities from
    //     // the same source card (e.g., two Heroic Resolve actions)
    //     const seenCardNameSources = new Set<string>();
    //     for (const action of this.actionAbilities) {
    //         if (action.printedAbility) {
    //             deduplicatedActionAbilities.push(action);
    //         } else if (!seenCardNameSources.has(action.gainAbilitySource.internalName)) {
    //             deduplicatedActionAbilities.push(action);
    //             seenCardNameSources.add(action.gainAbilitySource.internalName);
    //         }
    //     }

    //     const epicActionAbilities = deduplicatedActionAbilities
    //         .filter((action) => action.isEpicAction);

    //     return this.isBlank() ? epicActionAbilities : deduplicatedActionAbilities;
    // }

    /**
     * `SWU 7.3.1`: A constant ability is always in effect while the card it is on is in play. Constant abilities
     * don’t have any special text styling
     */
    public getConstantAbilities(): IConstantAbility[] {
        return this.constantAbilities;
    }

    // /**
    //  * Any actions that a player could legally invoke with this card as the source. This includes "default"
    //  * actions such as playing a card or attacking, as well as any action abilities from card text.
    //  */
    // public getActions(): PlayerOrCardAbility[] {
    //     return this.getActionAbilities();
    // }


    private validateCardData(cardData: ICardDataJson) {
        Contract.assertNotNullLike(cardData, 'Card data is null');
        Contract.assertNotNullLike(cardData.id, 'Card data id is null');
        Contract.assertNotNullLike(cardData.name, `Card ${cardData.id} is missing property 'title'`);
        Contract.assertNotNullLike(cardData.type, `Card ${cardData.name} is missing property 'type'`);
    }

    /**
     * If this is a subclass implementation of a specific card, validate that it matches the provided card data
     */
    private validateImplementationId(implementationId: { internalName: string; id: string }, cardData: ICardDataJson): void {
        if (cardData.id !== implementationId.id || cardData.internal_name !== implementationId.internalName) {
            throw new Error(
                `Provided card data { ${cardData.id}, ${cardData.internal_name} } does not match the data from the card class: { ${implementationId.id}, ${implementationId.internalName} }. Confirm that you are matching the card data to the right card implementation class.`
            );
        }
    }

    /**
     * Subclass implementations for specific cards must override this method and provide the id
     * information for the specific card
     */
    protected getImplementationId(): null | { internalName: string; id: string } {
        return null;
    }

    // eslint-disable-next-line @typescript-eslint/no-empty-function
    protected setupStateWatchers(registrar) {
    }

    // eslint-disable-next-line @typescript-eslint/no-empty-function
    protected initializeStateForAbilitySetup() {
    }

    public override toString() {
        return this.internalName;
    }

    // ******************************************* CARD TYPE HELPERS *******************************************
    /**
     * Returns true if the card is a type that can be put into play and considered "in play."
     * The returned type set is equivalent to {@link InPlayCard}.
     */
    public canBeInPlay(): boolean { //  this is IInPlayCard {  TODO fix this
        return false;
    }

    public isPlayable(): this is IPlayableCard {
        return false;
    }

    // ******************************************* KEYWORD HELPERS *******************************************
    public hasSomeKeyword(keywords: Set<KeywordName> | KeywordName | KeywordName[]): boolean {
        return this.hasSome(keywords, this.keywords.map((keyword) => keyword.name));
    }

    /** Helper method for {@link Card.keywords} */
    protected getKeywords() {
        let keywordInstances = [...this.printedKeywords];
        const gainKeywordEffects = this.getOngoingEffects().filter((ongoingEffect) => ongoingEffect.type === EffectName.GainKeyword);

        for (const effect of gainKeywordEffects) {
            const keywordProps = effect.getValue(this);

            if (Array.isArray(keywordProps)) {
                for (const props of keywordProps) {
                    keywordInstances.push(KeywordHelpers.keywordFromProperties(props, this));
                }
            } else {
                keywordInstances.push(KeywordHelpers.keywordFromProperties(keywordProps, this));
            }
        }

        keywordInstances = keywordInstances.filter((instance) => !instance.isBlank);

        return keywordInstances;
    }

    // *************************************** EFFECT HELPERS ***************************************
    public isBlank(): boolean {
        return this.hasOngoingEffect(EffectName.Blank);
    }

    // ******************************************* TRAIT HELPERS *******************************************
    // ******************************************* SUBTYPE HELPERS *******************************************
    public hasSomeSubtype(subtypes: Set<Subtype> | Subtype | Subtype[]): boolean {
        return this.hasSome(subtypes, this.subtypes);
    }

    /** Helper method for {@link Card.subtypes} */
    private getSubtypes() {
        const subtypes = this.getPrintedSubtypes();

        for (const gainedSubtype of this.getOngoingEffectValues(EffectName.GainSubtype)) {
            subtypes.add(gainedSubtype);
        }
        for (const lostSubtype of this.getOngoingEffectValues(EffectName.LoseSubtype)) {
            subtypes.delete(lostSubtype);
        }

        return subtypes;
    }

    protected getPrintedSubtypes(): Set<Subtype> {
        if (this.hasOngoingEffect(EffectName.PrintedAttributesOverride)) {
            const override = getPrintedAttributesOverride('printedSubtype', this.getOngoingEffectValues(EffectName.PrintedAttributesOverride));
            if (override != null) {
                return new Set(override);
            }
        }

        return new Set(this.printedSubtypes);
    }

    // ******************************************* ZONE MANAGEMENT *******************************************
    public initializeZone(zone: Zone) {
        Contract.assertIsNullLike(this.state.zone, `Attempting to initialize zone for card ${this.internalName} to ${zone.name} but it is already set`);

        this.zone = zone;

        this.initializeForStartZone();
        this.initializeForCurrentZone(null);
    }

    protected initializeForStartZone(): void {
        this.controller = this.owner;
    }

    /**
     * Deals with the engine effects of entering a new zone, making sure all statuses are set with legal values.
     * If a card should have a different status on entry (e.g., readied instead of exhausted), call this method first
     * and then update the card state(s) as needed.
     *
     * Subclass methods should override this and call the super method to ensure all statuses are set correctly.
     */
    protected initializeForCurrentZone(prevZone?: ZoneName) {
        this.state.hiddenForOpponent = EnumHelpers.isHiddenFromOpponent(this.zoneName, RelativePlayer.Self);

        switch (this.zoneName) {
            case ZoneName.Play:
                this.state.facedown = false;
                this.state.hiddenForController = false;
                break;

            case ZoneName.Inkwell:
                this.state.facedown = true;
                this.state.hiddenForController = false;
                break;

            case ZoneName.Deck:
                this.state.facedown = true;
                this.state.hiddenForController = true;
                break;

            case ZoneName.Hand:
                this.state.facedown = false;
                this.state.hiddenForController = false;
                break;
            case ZoneName.Discard:
                this.state.facedown = false;
                this.state.hiddenForController = false;
                break;

            default:
                Contract.fail(`Unknown zone enum value: ${this.zoneName}`);
        }
    }

    // ******************************************* MISC *******************************************
    private hasSome<T>(valueOrValuesToCheck: T | Set<T> | T[], cardValues: Set<T> | T[]): boolean {
        const valuesToCheck = this.asSetOrArray(valueOrValuesToCheck);
        const cardValuesContains = Array.isArray(cardValues)
            ? (value: T) => cardValues.includes(value)
            : (value: T) => cardValues.has(value);

        for (const value of valuesToCheck) {
            if (cardValuesContains(value)) {
                return true;
            }
        }
        return false;
    }

    private asSetOrArray<T>(valueOrValuesToCheck: T | Set<T> | T[]): Set<T> | T[] {
        if (!(valueOrValuesToCheck instanceof Set) && !(valueOrValuesToCheck instanceof Array)) {
            return [valueOrValuesToCheck];
        }
        return valueOrValuesToCheck;
    }

    // ******************************************* TMP METHODS *******************************************
    /**
     * Card should extend other classes making this inheriting more methods.
     * For now, I add here methods that will be inherited from other classes but still not implemented.
     */
    public isUnit(): boolean {
        return false;
    }

    public isInPlay(): boolean {
        return false;
    }

    public isUpgrade(): boolean {
        return false;
    }

    public refreshWhileInPlayKeywordAbilityEffects(): void {
        // TODO: implement
    }
}