import type { IOngoingEffectSourceState } from '../ongoingEffect/OngoingEffectSource';
import type { ICardDataJson } from '../../../utils/cardData/CardDataInterfaces';
import {
    AbilityRestriction,
    CardActionType,
    CardType,
    ChatObjectType,
    DeckZoneDestination,
    Duration,
    EffectName,
    EventName,
    RelativePlayer,
    Subtype,
    InkColor,
    VariantCardEffect,
    WildcardRelativePlayer,
    WildcardZoneName,
    ZoneName
} from '../Constants';
import type { KeywordInstance, KeywordWithCostValues, KeywordWithNumericValue } from '../ability/KeywordInstance';
import type { KeywordName, MoveZoneDestination, Rarity } from '../Constants';
import * as Contract from '../utils/Contract';
import { registerStateBase } from '../state/class-decorators';
import { statePrimitive } from '../state/state-decorators';
import type { IConstantAbility } from '../ongoingEffect/IConstantAbility';
import { OngoingEffectSource } from '../ongoingEffect/OngoingEffectSource';
import { getPrintedAttributesOverride } from '../ongoingEffect/effectImpl/PrintedAttributesOverride';
import * as KeywordHelpers from '../ability/KeywordHelpers';
import type { IConstantAbilityProps, IEffectAbilityProps, ISetId, ITriggeredAbilityProps, Zone } from '../../Interfaces';
import type { GameObjectRef } from '../GameObjectBase';
import * as EnumHelpers from '../utils/EnumHelpers';
import type { ICardWithCostProperty } from './propertyMixins/Cost';
import type { AbilityContext } from '../ability/AbilityContext';
import type { ICardWithActionAbilities } from './propertyMixins/EffectAbilityRegistration';
import type { Player } from '../Player';
import type { ICardWithDamageProperty } from './propertyMixins/Damage';
import type { PlayerOrCardAbility } from '../ability/PlayerOrCardAbility';
import { EffectAbility } from '../ability/EffectAbility';
import TriggeredAbility from '../ability/TriggeredAbility';
import { v4 as uuidv4 } from 'uuid';
import type { ICardWithConstantAbilities } from './propertyMixins/ConstantAbilityRegistration';
import type { ICharacterCard } from './propertyMixins/CharacterProperties';
import type { IInPlayCard } from './baseClasses/InPlayCard';
import type { CardAbility } from '../ability/CardAbility';
import type { ICardWithTriggeredAbilities } from './propertyMixins/TriggeredAbilityRegistration';
import type { ICardWithPreEnterPlayAbilities } from './propertyMixins/PreEnterPlayAbilityRegistration';
import type { IActionCard } from './ActionCard';
import type { IPlayableCard } from './baseClasses/PlayableCard';
import type { ICardWithPrintedQuestValueProperty } from './propertyMixins/PrintedQuestValue';
import type { ICardWithFreshInkProperty } from './propertyMixins/FreshInk';
import type { ILocationCard } from './propertyMixins/LocationProperties';
import type { IItemCard } from './propertyMixins/ItemProperties';
import type { ICardWithPrintedSingerProperty } from './propertyMixins/PrintedSingerValue';
import type { ICardWithUnderZoneProperty } from './propertyMixins/UnderZone';
import type { IPrintedTextAbility } from '../gameSteps/legalActionTypes';

export { VariantCardEffect };

/** Discriminant values for `abilityType` in getSummary card-ability entries. */
export type AbilityTypeSummary = 'triggered' | 'effect' | 'constant' | 'event' | 'alternatePlay' | 'printedText';

// required for mixins to be based on this class
export type CardConstructor<T extends ICardState = ICardState> = new (...args: any[]) => Card<T>;

export interface ICardVariant {
    variantCardId: string;
    rarity: Rarity;
    effect?: VariantCardEffect;
}

export interface ICardState extends IOngoingEffectSourceState {

    facedown: boolean;
    hiddenForController: boolean;
    hiddenForOpponent: boolean;
    inkedThisTurnVisible: boolean;

    controllerRef: GameObjectRef<Player>;

    zone: GameObjectRef<Zone> | null;
    movedFromZone: ZoneName | null;
    nextAbilityIdx: number;
}

export enum InitializeCardStateOption {
    Initialize = 'initialize',
    DoNotInitialize = 'doNotInitialize',
    ForceInitialize = 'forceInitialize'
}

/**
 * The base class for all card types. Any shared properties among all cards will be present here.
 *
 * To access properties / methods of specific subclass types, use check methods such as {@link Card.isCharacter}
 * or {@link Card.canBeExerted} to confirm that the card has the expected properties and then cast
 * to the specific card type or one of the union types in `CardTypes.js` as needed.
 */
@registerStateBase()
export class Card<T extends ICardState = ICardState> extends OngoingEffectSource<T> {
    public static checkHasNonKeywordRulesText(cardData: ICardDataJson) {
        const rulesText = cardData.rules_text;
        if (rulesText !== null && rulesText !== '') {
            return true;
        }

        // all the keywards require explicit implementation TODO: maybe some not!!!
        const keywords = cardData.keywords ?? null;
        if (keywords !== null && keywords.length !== 0) {
            return true;
        }

        return false;
    }

    protected readonly _inkColors: InkColor[] = [];
    protected readonly _backSideTitle?: string;
    protected readonly _internalName: string;
    protected readonly _subtitle?: string;
    protected readonly _title: string;
    private readonly _alsoKnownAs: string[];
    private readonly _alsoKnownAsForShift: string[];
    protected readonly _id: string;
    protected readonly _unique: boolean;
    protected readonly _printedType: CardType;
    protected readonly _printedKeywords: KeywordInstance[];
    protected readonly _inkable: boolean;
    protected readonly _variant?: ICardVariant;
    protected readonly canBeUpgrade: boolean;
    protected readonly hasNonKeywordAbilityText: boolean;
    protected readonly hasImplementationFile: boolean;
    protected readonly printedSubtypes: Set<Subtype>;
    protected readonly backsidePrintedSubtypes: Set<Subtype>;

    protected effectAbilities: EffectAbility[] = [];
    protected constantAbilities: IConstantAbility[] = [];
    protected printedTextAbilities: IPrintedTextAbility[] = [];
    protected disableWhenDefeatedCheck = false;
    protected disableOnAttackCheck = false;
    protected disableWhenPlayedCheck = false;
    protected disableWhenPlayedUsingShift = false;
    protected triggeredAbilities: TriggeredAbility[] = [];

    @statePrimitive() public accessor nextAbilityIdx: number = 0;

    protected get hiddenForController() {
        return this.state.hiddenForController;
    }

    protected get hiddenForOpponent() {
        return this.state.hiddenForOpponent;
    }

    public get inkedThisTurnVisible() {
        return this.state.inkedThisTurnVisible;
    }

    public set inkedThisTurnVisible(value: boolean) {
        this.state.inkedThisTurnVisible = value;
    }

    protected get movedFromZone() {
        return this.state.movedFromZone;
    }

    protected set movedFromZone(value: ZoneName | null) {
        this.state.movedFromZone = value;
    }

    // eslint-disable-next-line @typescript-eslint/class-literal-property-style
    protected get overrideNotImplemented(): boolean {
        return false;
    }

    protected get printedType(): CardType {
        if (this.hasOngoingEffect(EffectName.PrintedAttributesOverride)) {
            const override = getPrintedAttributesOverride('printedType', this.getOngoingEffectValues(EffectName.PrintedAttributesOverride));
            if (override != null) {
                return override;
            }
        }

        return this._printedType;
    }

    public get printedKeywords(): KeywordInstance[] {
        if (this.hasOngoingEffect(EffectName.PrintedAttributesOverride)) {
            const override = getPrintedAttributesOverride('printedKeywords', this.getOngoingEffectValues(EffectName.PrintedAttributesOverride));
            if (override != null) {
                return override;
            }
        }

        return this._printedKeywords;
    }

    // ******************************************** PROPERTY GETTERS ********************************************
    public get inkColors(): InkColor[] {
        if (this.hasOngoingEffect(EffectName.PrintedAttributesOverride)) {
            const override = getPrintedAttributesOverride('inkColors', this.getOngoingEffectValues(EffectName.PrintedAttributesOverride));
            if (override != null) {
                return override;
            }
        }

        return this._inkColors;
    }

    public get backSideTitle(): string {
        return this._backSideTitle;
    }

    public get controller(): Player {
        return this.game.gameObjectManager.get(this.state.controllerRef);
    }

    protected set controller(value: Player) {
        this.state.controllerRef = value.getRef();
    }

    public get facedown(): boolean {
        return this.state.facedown;
    }

    public get internalName(): string {
        return this._internalName;
    }

    public get variant(): ICardVariant | undefined {
        return this._variant;
    }

    public get keywords(): KeywordInstance[] {
        return this.getKeywords();
    }

    public get subtitle(): string {
        if (this.hasOngoingEffect(EffectName.PrintedAttributesOverride)) {
            const override = getPrintedAttributesOverride('subtitle', this.getOngoingEffectValues(EffectName.PrintedAttributesOverride));
            if (override != null) {
                return override;
            }
        }

        return this._subtitle;
    }

    public get title(): string {
        if (this.hasOngoingEffect(EffectName.PrintedAttributesOverride)) {
            const override = getPrintedAttributesOverride('title', this.getOngoingEffectValues(EffectName.PrintedAttributesOverride));
            if (override != null) {
                return override;
            }
        }

        return this._title;
    }

    public get titleAndSubtitle(): string {
        return this.title + (this.subtitle ? ' ' + this.subtitle : '');
    }

    /** Names this card counts as for ALL name-based effects */
    public get alsoKnownAs(): string[] {
        return this._alsoKnownAs;
    }

    /**
     * Returns true if this card counts as having the given name for any effect.
     * Checks the card's printed title plus any names declared in `also_known_as`.
     */
    public hasName(name: string): boolean {
        return this.title === name || this._alsoKnownAs.includes(name);
    }

    /**
     * Returns true if this card counts as having the given name for Shift targeting.
     * Checks `hasName` plus any names declared in `also_known_as_for_shift`.
     */
    public hasNameForShift(name: string): boolean {
        return this.hasName(name) || this._alsoKnownAsForShift.includes(name);
    }

    public get unique(): boolean {
        return this._unique;
    }

    public get inkable(): boolean {
        return this._inkable;
    }

    /** @deprecated use title instead**/
    public override get name() {
        return this.titleAndSubtitle;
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

    public get zoneName(): ZoneName {
        return this.zone?.name;
    }

    public get isImplemented(): boolean {
        // We consider a card "implemented" if it doesn't require any implementation
        return !this.overrideNotImplemented && (!this.hasNonKeywordAbilityText || this.hasImplementationFile);
    }

    // *********************************************** CONSTRUCTOR ***********************************************
    public constructor(
        public readonly owner: Player,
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

        this._inkColors = EnumHelpers.checkConvertToEnum(cardData.ink_colors, InkColor);
        this._internalName = cardData.internal_name;
        this._subtitle = cardData.subtitle === '' ? null : cardData.subtitle;
        this._title = cardData.name;
        this._alsoKnownAs = cardData.also_known_as ?? [];
        this._alsoKnownAsForShift = cardData.also_known_as_for_shift ?? [];
        this._printedType = Card.buildTypeFromPrinted(cardData.type);
        if (cardData.variantCardId) {
            const effect = cardData.variantEffect
                ? EnumHelpers.checkConvertToEnum(cardData.variantEffect, VariantCardEffect)[0]
                : undefined;
            this._variant = { variantCardId: cardData.variantCardId, rarity: cardData.rarity, effect };
        } else {
            this._variant = undefined;
        }
        this.controller = owner;
        this.id = cardData.id;
        this._inkable = cardData.ink_convertible;
        // this.canBeUpgrade = cardData.upgradeHp != null && cardData.upgradePower != null;
        this.printedSubtypes = new Set(EnumHelpers.checkConvertToEnum(cardData.subtypes, Subtype));
        // this.backsidePrintedSubtype = new Set(EnumHelpers.checkConvertToEnum(cardData.backSideTraits, Subtype));

        this._printedKeywords = KeywordHelpers.parseKeywords(
            this,
            cardData.keywords,
            cardData.rules_text
        );

        this.setupStateWatchers(this.owner.game.stateWatcherRegistrar);
        this.initializeStateForAbilitySetup();
    }


    // ******************************************* ABILITY GETTERS *******************************************
    /**
     * `SWU 7.2.1`: An action ability is an ability indicated by the bolded word “Action.” Most action
     * abilities have a cost in brackets that must be paid in order to use the ability.
     */
    public getEffectAbilities(): EffectAbility[] {
        const deduplicatedActionAbilities: EffectAbility[] = [];

        // Add any gained action abilities, deduplicating by any identical gained action abilities from
        // the same source card instance (e.g., a single card that somehow grants the same ability twice).
        // We use the source card's uuid rather than internalName so that two separate instances of the
        // same card (e.g. two copies of Dumbo in play) are correctly treated as distinct sources and
        // both surface their granted abilities as legal actions.
        const seenCardUuidSources = new Set<string>();
        for (const action of this.effectAbilities) {
            if (action.printedAbility) {
                deduplicatedActionAbilities.push(action);
            } else if (!seenCardUuidSources.has(action.gainAbilitySource.uuid)) {
                deduplicatedActionAbilities.push(action);
                seenCardUuidSources.add(action.gainAbilitySource.uuid);
            }
        }

        const epicActionAbilities = deduplicatedActionAbilities
            .filter((action) => action.isEpicAction);

        return this.isBlank() ? epicActionAbilities : deduplicatedActionAbilities;
    }

    /**
     * `SWU 7.3.1`: A constant ability is always in effect while the card it is on is in play. Constant abilities
     * don’t have any special text styling
     */
    public getConstantAbilities(): IConstantAbility[] {
        return this.constantAbilities;
    }

    /**
     * Any actions that a player could legally invoke with this card as the source. This includes "default"
     * actions such as playing a card or attacking, as well as any action abilities from card text.
     */
    public getActions(): PlayerOrCardAbility[] {
        return this.getEffectAbilities();
    }

    // **************************************** INITIALIZATION HELPERS ****************************************
    public static buildTypeFromPrinted(printedType: string): CardType {
        Contract.assertNonEmpty([printedType], 'No card types provided');

        switch (printedType) {
            case 'action':
                return CardType.Action;
            case 'character':
                return CardType.Character;
            case 'item':
                return CardType.Item;
            case 'location':
                return CardType.Location;
            case 'song':
                return CardType.Song;
            default:
                throw new Error(`Unexpected card type: ${printedType}`);
        }
    }

    private validateCardData(cardData: ICardDataJson) {
        Contract.assertNotNullLike(cardData, 'Card data is null');
        Contract.assertNotNullLike(cardData.id, 'Card data id is null');
        Contract.assertNotNullLike(cardData.name, `Card ${cardData.id} is missing property 'title'`);
        Contract.assertNotNullLike(cardData.type, `Card ${cardData.name} is missing property 'type'`);
    }

    protected unpackConstructorArgs(...args: any[]): [Player, ICardDataJson] {
        Contract.assertArraySize(args, 2);

        return [args[0] as Player, args[1] as ICardDataJson];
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

    protected override setupDefaultState() {
        super.setupDefaultState();

        this.state.facedown = true;
        this.state.hiddenForController = false;
        this.state.hiddenForOpponent = false;
        this.state.movedFromZone = null;
        this.nextAbilityIdx = 0;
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

    // eslint-disable-next-line @typescript-eslint/no-empty-function
    protected validateCardAbilities(abilities: TriggeredAbility[], cardText?: string) {
    }

    // ******************************************* ABILITY HELPERS *******************************************
    // this was renamed from createActionAbility to createEffectAbility
    public createEffectAbility<TSource extends Card = this>(properties: IEffectAbilityProps<TSource>): EffectAbility {
        return new EffectAbility(this.game, this, Object.assign(this.buildGeneralAbilityProps('action'), properties));
    }

    public createConstantAbility<TSource extends Card = this>(properties: IConstantAbilityProps<TSource>): IConstantAbility {
        const sourceZoneFilter = properties.sourceZoneFilter || WildcardZoneName.AnyPlay;

        return {
            duration: Duration.Persistent,
            sourceZoneFilter,
            ...properties,
            ...this.buildGeneralAbilityProps('constant'),
            uuid: uuidv4()
        };
    }

    protected createTriggeredAbility<TSource extends Card = this>(properties: ITriggeredAbilityProps<TSource>): TriggeredAbility {
        return new TriggeredAbility(this.game, this, Object.assign(this.buildGeneralAbilityProps('triggered'), properties));
    }

    protected getAbilityRegistrar() {
        return { };
    }

    protected buildGeneralAbilityProps(abilityTypeDescriptor: string) {
        return {
            cardName: this.title,

            // example: "wampa_triggered_0"
            abilityIdentifier: `${this.internalName}_${abilityTypeDescriptor}_${this.getNextAbilityIdx()}`,
        };
    }

    /** Increments the ability index counter used for adding an index number to an ability's ID */
    private getNextAbilityIdx() {
        this.nextAbilityIdx++;
        return this.nextAbilityIdx - 1;
    }

    // ******************************************* CARD TYPE HELPERS *******************************************
    public isAction(): this is IActionCard {  //  : this is IEventCard  Fix this
        return this.type === CardType.Action;
    }

    public isSong(): this is IActionCard {  //  : this isISongCard  Fix this
        return this.type === CardType.Song;
    }

    public isCharacter(): this is ICharacterCard {
        return this.type === CardType.Character;
    }

    public isUnit(): this is ICharacterCard {
        return this.type === CardType.Character;
    }

    public isItem(): this is IItemCard {
        return this.type === CardType.Item;
    }

    public isLocation(): this is ILocationCard {
        return this.type === CardType.Location;
    }

    /**
     * Returns true if the card is a type that can be put into play and considered "in play."
     * The returned type set is equivalent to {@link InPlayCard}.
     */
    public canBeInPlay(): this is IInPlayCard {
        return false;
    }

    public isPlayable(): this is IPlayableCard {
        return true;
    }

    public hasCost(): this is ICardWithCostProperty {
        return false;
    }

    public hasQuestValue(): this is ICardWithPrintedQuestValueProperty {
        return false;
    }

    public hasSingerValue(): this is ICardWithPrintedSingerProperty {
        return false;
    }

    public hasFreshInk(): this is ICardWithFreshInkProperty {
        return false;
    }

    /**
     * Returns true if the card is a type that can legally have triggered abilities.
     */
    public canRegisterActionAbilities(): this is ICardWithActionAbilities<this> {  // TODO: should be named EffectAbility or exert ability!!!
        return false;
    }

    /**
     * Returns true if the card is a type that can legally have triggered abilities.
     */
    public canRegisterConstantAbilities(): this is ICardWithConstantAbilities<this> {
        return false;
    }

    /**
     * Returns true if the card is a type that can legally have triggered abilities.
     */
    public canRegisterTriggeredAbilities(): this is ICardWithTriggeredAbilities<this> {
        return false;
    }

    /** Returns true if the card is of a type that can legally be damaged. Note that the card might still be in a zone where damage is not legal. */
    public canBeDamaged(): this is ICardWithDamageProperty {
        return false;
    }

    /**
     * Returns true if the card is in a zone where it can legally be exerted.
     * The returned type set is equivalent to {@link CardWithExertProperty}.
     */
    public canBeExerted(): this is IPlayableCard {
        return false;
    }

    /**
     * Returns true if the card is in a zone where it can legally be dried.
     * The returned type set is equivalent to {@link CardWithExertProperty}.  TODO maybe make this CardWithExertDryProperty
     */
    public canBeDried(): this is IPlayableCard {
        return false;
    }

    public canRegisterPreEnterPlayAbilities(): this is ICardWithPreEnterPlayAbilities {
        return false;
    }

    // ******************************************* KEYWORD HELPERS *******************************************
    public getKeywordsWithNumericValues(keywordName: KeywordName): KeywordWithNumericValue[] {
        const keywords = this.getKeywords().filter((keyword) => keyword.valueOf() === keywordName);

        const keywordsWithoutNumericValues = keywords.filter((keyword) => !keyword.hasNumericValue());
        Contract.assertTrue(keywordsWithoutNumericValues.length === 0, 'Found at least one keyword with missing numeric values');

        return keywords as KeywordWithNumericValue[];
    }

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

    public getKeywordsWithCostValues(keywordName: KeywordName): KeywordWithCostValues[] {
        const keywords = this.getKeywords().filter((keyword) => keyword.valueOf() === keywordName);

        const keywordsWithoutCostValues = keywords.filter((keyword) => !keyword.hasCostValue());
        Contract.assertTrue(keywordsWithoutCostValues.length === 0, 'Found at least one keyword with missing cost values');

        return keywords as KeywordWithCostValues[];
    }

    // *************************************** EFFECT HELPERS ***************************************
    public isBlank(): boolean {
        return this.hasOngoingEffect(EffectName.Blank);
    }

    public canTriggerAbilities(context: AbilityContext, ignoredRequirements = []): boolean {
        return (
            (ignoredRequirements.includes('triggeringRestrictions') ||
              !this.hasRestriction(AbilityRestriction.TriggerAbilities, context))
        );
    }

    public canInitiateKeywords(context: AbilityContext): boolean {
        return !this.facedown && !this.hasRestriction(AbilityRestriction.InitiateKeywords, context);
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
    /**
     * Moves a card to a new zone, optionally resetting the card's controller back to its owner.
     *
     * @param targetZoneName Zone to move to
     */
    public moveTo(targetZoneName: MoveZoneDestination, initializeCardState: InitializeCardStateOption = InitializeCardStateOption.Initialize, index?: number) {
        Contract.assertNotNullLike(this.state.zone, `Attempting to move card ${this.internalName} before initializing zone`);

        const prevZone = this.zoneName;
        const resetController = EnumHelpers.zoneMoveRequiresControllerReset(prevZone, targetZoneName);

        // if we're moving to deck top / bottom, don't bother checking if we're already in the zone
        if (!([DeckZoneDestination.DeckBottom, DeckZoneDestination.DeckTop] as MoveZoneDestination[]).includes(targetZoneName)) {
            const originalZone = this.zone;
            const moveToZone = (resetController ? this.owner : this.controller)
                .getZone(EnumHelpers.asConcreteZone(targetZoneName));

            if (originalZone === moveToZone) {
                // in ForceInitialize mode, we need to reinitialize the card even if it hasn't moved (e.g. ejected pilot)
                if (initializeCardState === InitializeCardStateOption.ForceInitialize) {
                    this.initializeForCurrentZone(this.zoneName);
                }

                return;
            }
        }

        this.removeFromCurrentZone();

        if (resetController) {
            this.controller = this.owner;
        }

        this.addSelfToZone(targetZoneName, index);

        this.postMoveSteps(prevZone, initializeCardState);
    }

    public addCardUnder(card: ICardWithUnderZoneProperty, initializeCardState: InitializeCardStateOption = InitializeCardStateOption.Initialize, facedown?: boolean) {
        const prevZone = this.zoneName;
        Contract.assertTrue(prevZone === ZoneName.Deck || prevZone === ZoneName.Discard, `addCardUnder only supports cards from Deck or Discard, card was in ${prevZone}`);
        this.removeFromCurrentZone();

        this.zone = card.underZone;
        card.putCardUnder(this);

        this.postMoveSteps(prevZone, initializeCardState);

        if (facedown !== undefined) {
            this.state.facedown = facedown;
        }
    }

    protected removeFromCurrentZone() {
        // if (this.zone.name === ZoneName.Base) {
        //     if (this.isLeader()) {
        //         this.zone.removeLeader();
        //     } else if (this.isForceToken()) {
        //         this.zone.removeForceToken();
        //     } else {
        //         Contract.fail(`Attempting to move card ${this.internalName} from ${this.zone}`);
        //     }
        // } else {
        this.zone.removeCard(this);
        // }
    }


    private addSelfToZone(zoneName: MoveZoneDestination, index?: number) {
        switch (zoneName) {
            case DeckZoneDestination.DeckBottom:
            case DeckZoneDestination.DeckTop:
                this.zone = this.owner.deckZone;
                Contract.assertTrue(this.isPlayable());
                this.zone.addCard(this, zoneName);
                break;
            case ZoneName.Discard:
                this.zone = this.owner.discardZone;
                Contract.assertTrue(this.isPlayable());
                this.zone.addCard(this);
                break;
            case ZoneName.Character:
                this.zone = this.game.characterZone;
                Contract.assertTrue(this.canBeInPlay());
                if (index !== undefined) {
                    this.zone.addCardAtIndex(this, index);
                } else {
                    this.zone.addCard(this);
                }
                break;
            case ZoneName.Location:
                this.zone = this.game.locationZone;
                Contract.assertTrue(this.canBeInPlay());
                this.zone.addCard(this);
                break;
            case ZoneName.Item:
                this.zone = this.game.itemZone;
                Contract.assertTrue(this.canBeInPlay());
                this.zone.addCard(this);
                break;
            case ZoneName.Hand:
                this.zone = this.owner.handZone;
                Contract.assertTrue(this.isPlayable());
                this.zone.addCard(this);
                break;
            case ZoneName.OutsideTheGame:
                this.zone = this.owner.outsideTheGameZone;
                Contract.assertTrue(this.isPlayable());
                this.zone.addCard(this);
                break;
            case ZoneName.Inkwell:
                this.zone = this.controller.inkwellZone;
                Contract.assertTrue(this.isPlayable());
                this.zone.addCard(this);
                break;
            default:
                Contract.fail(`Unknown zone enum value: ${zoneName}`);
        }
    }

    protected postMoveSteps(movedFromZone: ZoneName, initializeCardState: InitializeCardStateOption = InitializeCardStateOption.Initialize) {
        if (initializeCardState === InitializeCardStateOption.Initialize || initializeCardState === InitializeCardStateOption.ForceInitialize) {  //  TODO: fixupdate this
            this.initializeForCurrentZone(movedFromZone);
        }

        this.game.emitEvent(EventName.OnCardMoved, null, {
            card: this,
            originalZone: movedFromZone,
            newZone: this.zoneName
        });

        this.registerMove(movedFromZone);
    }

    protected registerMove(movedFromZone: ZoneName) {
        this.game.registerMovedCard(this);
    }

    /**
     * Updates the card's abilities for its current zone after being moved.
     * Called from {@link Game.resolveGameState} after event resolution.
     */
    public resolveAbilitiesForNewZone() {
        // TODO: do we need to consider a case where a card is moved from one arena to another,
        // where we maybe wouldn't reset events / effects / limits?
        this.updateActionAbilitiesForZone(this.movedFromZone, this.zoneName);
        this.updateTriggeredAbilitiesForZone(this.movedFromZone, this.zoneName);
        this.updateConstantAbilityEffects(this.movedFromZone, this.zoneName);  // Check if it returns an error in console
        this.updateKeywordAbilityEffects(this.movedFromZone, this.zoneName);

        this.movedFromZone = null;
    }

    // Should be renamed to updateEffect... TODO
    protected updateActionAbilitiesForZone(from: ZoneName, to: ZoneName) {
        this.updateActionAbilitiesForZoneInternal(this.effectAbilities, from, to);
    }

    // Should be renamed to updateEffect... TODO
    protected updateActionAbilitiesForZoneInternal(actionAbilities: EffectAbility[], from: ZoneName, to: ZoneName) {
        if (!EnumHelpers.isPlay(from) || !EnumHelpers.isPlay(to)) {
            for (const action of actionAbilities) {
                if (action.limit) {
                    action.limit.reset();
                }
            }
        }
    }

    protected updateTriggeredAbilitiesForZone(from: ZoneName, to: ZoneName) {
        this.updateTriggeredAbilityEventsInternal(this.triggeredAbilities, from, to);
    }

    protected updateTriggeredAbilityEventsInternal(triggeredAbilities: TriggeredAbility[], from: ZoneName, to: ZoneName) {
        if (!EnumHelpers.isPlay(from) || !EnumHelpers.isPlay(to)) {
            for (const triggeredAbility of triggeredAbilities) {
                if (triggeredAbility.limit) {
                    triggeredAbility.limit.reset();
                }
            }
        }

        for (const triggeredAbility of triggeredAbilities) {
            if (EnumHelpers.cardZoneMatches(to, triggeredAbility.zoneFilter) && !EnumHelpers.cardZoneMatches(from, triggeredAbility.zoneFilter)) {
                triggeredAbility.registerEvents();
            } else if (!EnumHelpers.cardZoneMatches(to, triggeredAbility.zoneFilter) && EnumHelpers.cardZoneMatches(from, triggeredAbility.zoneFilter)) {
                triggeredAbility.unregisterEvents();
            }
        }
    }

    protected updateConstantAbilityEffects(from: ZoneName, to: ZoneName) {
        this.updateConstantAbilityEffectsInternal(this.constantAbilities, from, to);
    }

    protected updateConstantAbilityEffectsInternal(constantAbilities: IConstantAbility[], from: ZoneName, to: ZoneName, allowIdempotentUnregistration = false) {
        if (!EnumHelpers.isPlay(to) || from === ZoneName.Discard) {  // || from === ZoneName.Capture
            this.removeLastingEffects();
        }

        for (const constantAbility of constantAbilities) {
            if (constantAbility.sourceZoneFilter === WildcardZoneName.Any) {
                continue;
            }
            if (
                !EnumHelpers.cardZoneMatches(from, constantAbility.sourceZoneFilter) &&
                EnumHelpers.cardZoneMatches(to, constantAbility.sourceZoneFilter)
            ) {
                constantAbility.registeredEffects = this.addEffectToEngine(constantAbility);
            } else if (
                EnumHelpers.cardZoneMatches(from, constantAbility.sourceZoneFilter) &&
                !EnumHelpers.cardZoneMatches(to, constantAbility.sourceZoneFilter)
            ) {
                const registeredEffects = constantAbility.registeredEffects;
                if (!registeredEffects) {
                    Contract.assertTrue(allowIdempotentUnregistration, `Attempting to unregister effects for constant ability ${constantAbility.title} on ${this.internalName} but it is not registered`);
                    continue;
                }

                this.removeEffectFromEngine(constantAbility.registeredEffects);
                constantAbility.registeredEffects = [];
            }
        }
    }

    /** Register / un-register the effects for any abilities from keywords */
    // eslint-disable-next-line @typescript-eslint/no-empty-function
    protected updateKeywordAbilityEffects(from: ZoneName, to: ZoneName) { }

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
     * If a card should have a different status on entry (e.g., readied instead of exerted), call this method first
     * and then update the card state(s) as needed.
     *
     * Subclass methods should override this and call the super method to ensure all statuses are set correctly.
     */
    protected initializeForCurrentZone(prevZone?: ZoneName) {
        this.state.hiddenForOpponent = EnumHelpers.isHiddenFromOpponent(this.zoneName, RelativePlayer.Self);

        switch (this.zoneName) {
            case ZoneName.Character:
            case ZoneName.Location:
            case ZoneName.Item:
                this.state.facedown = false;
                this.state.hiddenForController = false;
                this.state.inkedThisTurnVisible = false;
                break;

            case ZoneName.Inkwell:
                this.state.facedown = true;
                this.state.hiddenForController = true;
                this.state.inkedThisTurnVisible = false;
                break;

            case ZoneName.Deck:
                this.state.facedown = true;
                this.state.hiddenForController = true;
                this.state.inkedThisTurnVisible = false;
                break;

            case ZoneName.Hand:
                this.state.facedown = false;
                this.state.hiddenForController = false;
                this.state.inkedThisTurnVisible = false;
                break;

            case ZoneName.Under:
                this.state.facedown = true;
                this.state.hiddenForController = true;
                this.state.inkedThisTurnVisible = false;
                break;

            case ZoneName.Shift:
            case ZoneName.Discard:
            case ZoneName.OutsideTheGame:
                this.state.facedown = false;
                this.state.hiddenForController = false;
                this.state.inkedThisTurnVisible = false;
                break;

            default:
                Contract.fail(`Unknown zone enum value: ${this.zoneName}`);
        }
    }

    // ******************************************* MISC *******************************************
    public override isCard(): this is Card {
        return true;
    }

    protected assertPropertyEnabledForZone(propertyVal: any, propertyName: string) {
        Contract.assertNotNullLike(propertyVal, this.buildPropertyDisabledForZoneStr(propertyName));
    }

    protected assertPropertyEnabledForZoneBoolean(enabled: boolean, propertyName: string) {
        Contract.assertTrue(enabled, this.buildPropertyDisabledForZoneStr(propertyName));
    }

    private buildPropertyDisabledForZoneStr(propertyName: string) {
        return `Attempting to read property '${propertyName}' on '${this.internalName}' but it is in zone '${this.zoneName}' where the property does not apply`;
    }

    public isInk() {
        return this.zoneName === ZoneName.Inkwell;
    }

    /** @deprecated Copied from L5R, not yet updated for SWU rules */
    public anotherUniqueInPlay(player) {
        return (
            this.unique &&
            this.game.allCards.some(
                (card: any) =>
                    card.isInPlay() &&
                    card.title === this.title &&
                    card !== this &&
                    (card.owner === player || card.controller === player || card.owner === this.owner)
            )
        );
    }

    /** @deprecated Copied from L5R, not yet updated for SWU rules */
    public anotherUniqueInPlayControlledBy(player) {
        return (
            this.unique &&
            this.game.allCards.some(
                (card: any) =>
                    card.isInPlay() &&
                    card.title === this.title &&
                    card !== this &&
                    card.controller === player
            )
        );
    }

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

    public getModifiedAbilityLimitMax(player: Player, ability: CardAbility, max: number): number {
        const effects = this.getOngoingEffects().filter((effect) => effect.type === EffectName.IncreaseLimitOnAbilities);
        let total = max;
        effects.forEach((effect) => {
            const value = effect.getValue(this);
            const applyingPlayer = value.applyingPlayer || effect.context.player;
            const targetAbility = value.targetAbility;
            if ((!targetAbility || targetAbility === ability) && applyingPlayer === player) {
                total++;
            }
        });

        return total;
    }

    protected buildKeywordsSummary(): { name: string; number?: number }[] {
        return this.keywords.map((keyword) => {
            if (keyword.hasCostValue()) {
                return keyword.getShiftSummaryInfo();
            }
            return {
                name: keyword.name,
                ...(keyword.hasNumericValue() && { number: keyword.value }),
            };
        });
    }

    public addPrintedTextAbility(props: IPrintedTextAbility): void {
        this.printedTextAbilities.push(props);
    }

    // TODO: Clean this up and review rules for visibility. We can probably reduce this down to arity 1
    /*
    * This is the infomation for each card that is sent to the client.
    */
    public getSummary(activePlayer: Player, overrideHidden: boolean = false): any {
        const isActivePlayer = activePlayer === this.controller;
        const selectionState = activePlayer.getCardSelectionState(this);
        const isInkedThisTurnVisible = this.isInkwell() && !!this.inkedThisTurnVisible;

        // If it is not the active player, not overrideHidden, and in opposing hand or deck - return facedown card
        if (!overrideHidden && !isInkedThisTurnVisible && (this.zone.hiddenForPlayers === WildcardRelativePlayer.Any || (!isActivePlayer && this.zone.hiddenForPlayers === RelativePlayer.Opponent))) {
            const state = {
                controllerId: this.controller.id,
                ownerId: this.owner.id,
                zone: this.zoneName,
                uuid: isActivePlayer ? this.uuid : undefined
            };
            return { ...state, ...selectionState, hidden: true as const };
        }

        const legalActions = activePlayer.getLegalActionsForCard(this.uuid);
        let legalActionDetails: {
            challenge?: { legalTargetUuids: string[] };
            playWithSing?: { legalSingerUuids: string[] };
            moveToLocation?: { legalTargetUuids: string[] };
            playWithShift?: { legalTargetUuids: string[] };
            activatedAbilities?: { abilityUuid: string; title: string }[];
        } | undefined;
        if (legalActions?.length) {
            legalActionDetails = {};
            if (legalActions.includes(CardActionType.Challenge)) {
                legalActionDetails.challenge = { legalTargetUuids: activePlayer.getLegalChallengeTargetsForCard(this.uuid) ?? [] };
            }
            if (legalActions.includes(CardActionType.PlayWithSing)) {
                legalActionDetails.playWithSing = { legalSingerUuids: activePlayer.getLegalSingerTargetsForCard(this.uuid) ?? [] };
            }
            if (legalActions.includes(CardActionType.MoveToLocation)) {
                legalActionDetails.moveToLocation = { legalTargetUuids: activePlayer.getLegalMoveToLocationTargetsForCard(this.uuid) ?? [] };
            }
            if (legalActions.includes(CardActionType.PlayWithShift)) {
                legalActionDetails.playWithShift = { legalTargetUuids: activePlayer.getLegalShiftTargetsForCard(this.uuid) ?? [] };
            }
            if (legalActions.includes(CardActionType.ActivatedAbility)) {
                const activatedDetails = activePlayer.getLegalActivatedAbilitiesForCard(this.uuid);
                if (activatedDetails && activatedDetails.length > 0) {
                    legalActionDetails.activatedAbilities = activatedDetails;
                }
            }
            if (Object.keys(legalActionDetails).length === 0) {
                legalActionDetails = undefined;
            }
        }

        const dedupedEffectAbilities = this.getEffectAbilities();
        const cardAbilities = [
            // printedText entries are shown first so they appear in the same order
            // they were registered in setupCardAbilities (always before other abilities).
            ...this.printedTextAbilities
                .map((a) => ({
                    abilityType: 'printedText' as AbilityTypeSummary,
                    title: a.name ? `${a.name} ${a.text}` : a.text,
                    gained: false,
                })),
            ...this.constantAbilities
                .filter((a) => !a.hideFromPanel)
                .map((a) => ({ abilityType: 'constant' as AbilityTypeSummary, title: a.title, gained: false })),
            ...this.triggeredAbilities
                .filter((a) => a.printedAbility && !a.isKeywordAbility() && !a.hideFromPanel)
                .map((a) => ({ abilityType: a.type as AbilityTypeSummary, title: a.title, gained: false })),
            ...this.triggeredAbilities
                .filter((a) => !a.printedAbility && !a.isKeywordAbility() && !a.hideFromPanel)
                .map((a) => ({ abilityType: a.type as AbilityTypeSummary, title: a.title, gained: true })),
            ...dedupedEffectAbilities
                .filter((a) => a.printedAbility && !a.hideFromPanel)
                .map((a) => ({ abilityType: 'effect' as AbilityTypeSummary, title: a.title, gained: false, abilityUuid: a.uuid })),
            ...dedupedEffectAbilities
                .filter((a) => !a.printedAbility && !a.hideFromPanel)
                .map((a) => ({ abilityType: 'effect' as AbilityTypeSummary, title: a.title, gained: true, abilityUuid: a.uuid })),
        ];

        const state = {
            id: this.cardData.id,
            ...(this._variant ? { variant: this._variant } : {}),
            setId: this.setId,
            controllerId: this.controller.id,
            ownerId: this.owner.id,
            inkColors: this.inkColors,
            zone: this.zoneName,
            name: this.cardData.name,
            subtitle: this.subtitle || undefined,
            subtypes: Array.from(this.subtypes),
            keywords: this.buildKeywordsSummary(),
            strength: this.cardData.strength,
            willpower: this.cardData.willpower,
            questValue: this.cardData.quest_value,
            unimplemented: !this.isImplemented || undefined,    // don't bother sending "unimplemented: false" to the client
            type: this.type,
            uuid: this.uuid,
            printedType: this.printedType,
            legalActions: legalActions ?? undefined,
            legalActionDetails,
            cardAbilities: cardAbilities.length > 0 ? cardAbilities : undefined,
            ...selectionState
        };

        return state;
    }

    public getCardState(): any {
        return {
            internalName: this.internalName,
            controllerId: this.controller.id,
            type: this.type
        };
    }

    public override getShortSummary() {
        return { ...super.getShortSummary(),
            controllerId: this.controller.id,
            setId: this.setId,
            ...(this._variant ? { variant: this._variant } : {}),
            type: ChatObjectType.Card,
            printedType: this.printedType };
    }

    public override getShortSummaryForControls(activePlayer: Player): any {
        if (!this.isHiddenForPlayer(activePlayer)) {
            return { hidden: true };
        }
        return super.getShortSummaryForControls(activePlayer);
    }

    private isHiddenForPlayer(player: Player) {
        switch (player) {
            case this.controller:
                return (this.isInkwell() && !this.state.inkedThisTurnVisible) || this.state.hiddenForController;
            case this.controller.opponent:
                return (this.isInkwell() && !this.state.inkedThisTurnVisible) || this.state.hiddenForOpponent;
            default:
                Contract.fail(`Unknown player: ${player}`);
                return false;
        }
    }

    public isResource() {
        throw new Error('isResource to be removed');
    }

    public isInkwell() {
        return this.zoneName === ZoneName.Inkwell;
    }

    // TODO: should we break this out into variants for event (Play) vs other (EnterPlay)?
    public canPlay(context, type) {
        return (
            !this.hasRestriction(type, context) &&
            !context.player.hasRestriction(type, context) &&
            !this.hasRestriction(AbilityRestriction.Play, context) &&
            !context.player.hasRestriction(AbilityRestriction.Play, context) &&
            !this.hasRestriction(AbilityRestriction.EnterPlay, context) &&
            !context.player.hasRestriction(AbilityRestriction.EnterPlay, context)
        );
    }

    public canQuest(context) {
        return (
            !this.hasRestriction(AbilityRestriction.Quest, context) &&
            !context.player.hasRestriction(AbilityRestriction.Quest, context)
        );
    }

    // ******************************************* TMP METHODS *******************************************
    /**
     * Card should extend other classes making this inheriting more methods.
     * For now, I add here methods that will be inherited from other classes but still not implemented.
     */

    //  TODO try to remove these
    public isUpgrade(): boolean {
        return false;
    }

    public isLeader(): boolean {
        return false;
    }

    public isForceToken(): boolean {
        return false;
    }
}