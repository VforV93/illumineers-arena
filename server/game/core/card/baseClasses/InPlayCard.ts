import type { ICardDataJson } from '../../../../utils/cardData/CardDataInterfaces';
import type { IConstantAbilityProps, IPlayRestrictionAbilityProps, ITriggeredAbilityBaseProps, WhenTypeOrStandard } from '../../../Interfaces';
import type { AbilityContext } from '../../ability/AbilityContext';
import type TriggeredAbility from '../../ability/TriggeredAbility';
import * as CardSelectorFactory from '../../cardSelector/CardSelectorFactory';
import type { ZoneName } from '../../Constants';
import { AbilityRestriction, CardType, RelativePlayer, StandardTriggeredAbilityType, TargetMode, WildcardZoneName } from '../../Constants';
import type { GameObjectRef } from '../../GameObjectBase';
import type { ISelectCardPromptProperties } from '../../gameSteps/PromptInterfaces';
import { SelectCardMode } from '../../gameSteps/PromptInterfaces';
import type { Player } from '../../Player';
import * as Contract from '../../utils/Contract';
import * as EnumHelpers from '../../utils/EnumHelpers';
import * as Helpers from '../../utils/Helpers';
import { type Card } from '../Card';
import { WithAllAbilityTypes } from '../propertyMixins/AllAbilityTypeRegistrations';
import type { ICharacterCard } from '../propertyMixins/CharacterProperties';
import type { ICardWithConstantAbilities } from '../propertyMixins/ConstantAbilityRegistration';
import type { ICardWithCostProperty } from '../propertyMixins/Cost';
import { WithCost } from '../propertyMixins/Cost';
import type { ICardWithActionAbilities } from '../propertyMixins/EffectAbilityRegistration';
import type { ICardWithTriggeredAbilities } from '../propertyMixins/TriggeredAbilityRegistration';
import type { IBasicAbilityRegistrar, IInPlayCardAbilityRegistrar } from '../AbilityRegistrationInterfaces';
import type { IDecreaseCostAbilityProps, IPlayableCard, IPlayableCardState } from './PlayableCard';
import { PlayableCard } from './PlayableCard';
import AbilityHelper from '../../../AbilityHelper';
import { stateValue, statePrimitive, stateRef } from '../../state/state-decorators';

const InPlayCardParent = WithAllAbilityTypes(WithCost(PlayableCard));

// required for mixins to be based on this class
export type InPlayCardConstructor<T extends IInPlayCardState = IInPlayCardState> = new (...args: any[]) => InPlayCard<T>;

export interface IInPlayCardState extends IPlayableCardState {
    disableOngoingEffectsForDefeatFlag: boolean | null;
    mostRecentInPlayIdValue: number;
    pendingDefeatFlag: boolean | null;
    parentCardRef: GameObjectRef<ICharacterCard> | null;
}

export interface IInPlayCard extends IPlayableCard, ICardWithCostProperty, ICardWithActionAbilities<IInPlayCard>, ICardWithConstantAbilities<IInPlayCard>, ICardWithTriggeredAbilities<IInPlayCard> {
    readonly printedUpgradeHp: number;
    readonly printedUpgradePower: number;
    get disableOngoingEffectsForDefeat(): boolean;
    get inPlayId(): number;
    get mostRecentInPlayId(): number;
    get parentCard(): ICharacterCard;
    get pendingDefeat(): boolean;
    hasCardUnder(): boolean;
    isInPlay(): boolean;
    registerPendingUniqueDefeat();
    checkUnique();
    checkIsShiftable(): void;
}

/**
 * Subclass of {@link Card} (via {@link PlayableOrDeployableCard}) that adds properties for cards that
 * can be in any "in-play" zones (`SWU 4.9`). This encompasses all card types other than events or bases.
 *
 * The unique properties of in-play cards added by this subclass are:
 * 1. "Ongoing" abilities, i.e., triggered abilities and constant abilities
 * 2. Defeat state management
 * 3. Uniqueness management
 */
export class InPlayCard<T extends IInPlayCardState = IInPlayCardState> extends InPlayCardParent<T> implements IInPlayCard {
    public readonly printedUpgradeHp: number;
    public readonly printedUpgradePower: number;

    @stateValue<boolean | null>() protected accessor disableOngoingEffectsForDefeatFlag: boolean | null = null;
    @stateValue<boolean | null>() protected accessor pendingDefeatFlag: boolean | null = null;
    @statePrimitive() protected accessor mostRecentInPlayIdValue: number = -1;
    @stateRef<ICharacterCard>() protected accessor parentCardRef: ICharacterCard | null = null;

    protected attachCondition: (card: Card) => boolean;

    /**
     * If true, then this card's ongoing effects are disabled in preparation for it to be defeated (usually due to unique rule).
     * Triggered abilities are not disabled until it leaves the field.
     *
     * Can only be true if pendingDefeat is also true.
     */
    public get disableOngoingEffectsForDefeat(): boolean {
        const flag = this.disableOngoingEffectsForDefeatFlag;
        this.assertPropertyEnabledForZone(flag, 'disableOngoingEffectsForDefeat');
        if (flag == null) {
            return false;  // unreachable post-assertion; lint-safe
        }
        return flag;
    }

    /**
     * Every time a card enters play, it becomes a new "copy" of the card as far as the game is concerned (SWU 8.6.4).
     * This in-play id is used to distinguish copies of the card - every time it enters play, the id is incremented.
     * If the card is no longer in play, this property is not available and {@link mostRecentInPlayId} should be used instead.
     */
    public get inPlayId() {
        this.assertPropertyEnabledForZoneBoolean(EnumHelpers.isPlay(this.zoneName), 'inPlayId');
        return this.mostRecentInPlayIdValue;
    }

    /**
     * If the card is in a non-hidden, non-arena zone, this property is the most recent value of {@link inPlayId} for the card.
     * This is used to determine e.g. if a card in the discard pile was defeated this phase.
     */
    public get mostRecentInPlayId() {
        this.assertPropertyEnabledForZoneBoolean(
            !EnumHelpers.isPlay(this.zoneName) && this.zone.hiddenForPlayers == null,
            'mostRecentInPlayId'
        );
        return this.mostRecentInPlayIdValue;
    }

    /** The card that this card is underneath */
    public get parentCard(): ICharacterCard {
        const ref = this.parentCardRef;
        Contract.assertNotNullLike(ref);
        if (ref == null) {
            // Unreachable post-assertion; satisfies TS narrowing.
            throw new Error('parentCardRef unexpectedly null');
        }
        return ref;
    }

    protected set parentCard(value: ICharacterCard | null) {
        this.parentCardRef = value;
    }

    /**
     * If true, then this card is queued to be defeated as a consequence of another effect (damage, unique rule)
     * and will be removed from the field after the current event window has finished the resolution step.
     *
     * When this is true, most systems cannot target the card.
     */
    public get pendingDefeat(): boolean {
        const flag = this.pendingDefeatFlag;
        this.assertPropertyEnabledForZone(flag, 'pendingDefeat');
        if (flag == null) {
            return false;  // unreachable post-assertion; lint-safe
        }
        return flag;
    }

    public constructor(owner: Player, cardData: ICardDataJson) {
        super(owner, cardData);

        // this class is for all card types other than Action (Base is checked in the superclass constructor)
        Contract.assertFalse(this.printedType === CardType.Action);
    }

    protected override setupDefaultState() {
        super.setupDefaultState();

        this.pendingDefeatFlag = null;
        this.mostRecentInPlayIdValue = -1;
        this.disableOngoingEffectsForDefeatFlag = null;
        this.parentCardRef = null;
    }

    public isInPlay(): boolean {
        return EnumHelpers.isPlay(this.zoneName);
    }

    public override canBeInPlay(): this is IInPlayCard {
        return true;
    }

    protected setPendingDefeatEnabled(enabledStatus: boolean) {
        this.pendingDefeatFlag = enabledStatus ? false : null;
        this.disableOngoingEffectsForDefeatFlag = enabledStatus ? false : null;
    }

    public checkIsShiftable(): void {
        throw new Error(`Card ${this.internalName} may not be shifted`);
    }

    public assertIsUpgrade(): void {
        Contract.assertTrue(this.isUpgrade());
        Contract.assertNotNullLike(this.parentCardRef);
    }

    public getUpgradeHp(): number {
        return this.printedUpgradeHp;
    }

    public getUpgradePower(): number {
        return this.printedUpgradePower;
    }

    protected updateStateOnShift() {
        return;
    }

    public hasCardUnder() {
        return false;
    }


    /**
     * This is required because a gainCondition call can happen after an upgrade is discarded,
     * so we need to short-circuit in that case to keep from trying to access illegal state such as parentCard
     */
    protected addZoneCheckToGainCondition(gainCondition?: (context: AbilityContext<this>) => boolean) {
        return gainCondition == null
            ? null
            : (context: AbilityContext<this>) => this.isInPlay() && gainCondition(context);
    }

    public override getSummary(activePlayer: Player, overrideHidden: boolean = false) {
        return {
            ...super.getSummary(activePlayer, overrideHidden),
            parentCardId: this.parentCardRef ? this.parentCardRef.uuid : null
        };
    }

    // ********************************************* ABILITY SETUP *********************************************
    protected addWhenPlayedAbility(properties: ITriggeredAbilityBaseProps<this>): TriggeredAbility {
        const when: WhenTypeOrStandard = { [StandardTriggeredAbilityType.WhenPlayed]: true };
        return this.addTriggeredAbility({ ...properties, when });
    }

    protected addWhenDefeatedAbility(properties: ITriggeredAbilityBaseProps<this>): TriggeredAbility {
        const when: WhenTypeOrStandard = { [StandardTriggeredAbilityType.WhenBanished]: true };
        const triggeredProperties = Object.assign(properties, { when });
        return this.addTriggeredAbility(triggeredProperties);
    }

    /** Add a constant ability on the card that decreases its cost under the given condition */
    protected addDecreaseCostAbility(properties: IDecreaseCostAbilityProps<this>): IConstantAbilityProps<this> {
        return this.addConstantAbility(this.createConstantAbility(this.generateDecreaseCostAbilityProps(properties)));
    }

    protected addPlayRestrictionAbility(properties: IPlayRestrictionAbilityProps): IConstantAbilityProps<this> {
        return this.addConstantAbility(this.createConstantAbility({
            title: properties.title,
            sourceZoneFilter: WildcardZoneName.Any,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Play, restrictedActionCondition: properties.restrictedActionCondition })
        }));
    }

    // /** Add a constant ability on the card that ignores all aspect penalties under the given condition */
    // protected addIgnoreAllAspectPenaltiesAbility(properties: IIgnoreAllAspectPenaltiesProps<this>): IConstantAbilityProps<this> {
    //     return this.addConstantAbility(this.createConstantAbility(this.generateIgnoreAllAspectPenaltiesAbilityProps(properties)));
    // }

    // /** Add a constant ability on the card that ignores specific aspect penalties under the given condition */
    // protected addIgnoreSpecificAspectPenaltyAbility(properties: IIgnoreSpecificAspectPenaltyProps<this>): IConstantAbilityProps<this> {
    //     return this.addConstantAbility(this.createConstantAbility(this.generateIgnoreSpecificAspectPenaltiesAbilityProps(properties)));
    // }

    public override registerMove(movedFromZone: ZoneName): void {
        super.registerMove(movedFromZone);

        this.movedFromZone = movedFromZone;
    }

    protected override getAbilityRegistrar(): IInPlayCardAbilityRegistrar<this> {
        return {
            ...super.getAbilityRegistrar() as IBasicAbilityRegistrar<this>,
            addWhenPlayedAbility: (properties: ITriggeredAbilityBaseProps<this>) => this.addWhenPlayedAbility(properties),
            addWhenDefeatedAbility: (properties: ITriggeredAbilityBaseProps<this>) => this.addWhenDefeatedAbility(properties),
            addDecreaseCostAbility: (properties: IDecreaseCostAbilityProps<this>) => this.addDecreaseCostAbility(properties),
            addPlayRestrictionAbility: (properties: IPlayRestrictionAbilityProps) => this.addPlayRestrictionAbility(properties)
        };
    }

    protected override initializeForCurrentZone(prevZone?: ZoneName) {
        super.initializeForCurrentZone(prevZone);

        if (EnumHelpers.isPlay(this.zoneName)) {
            this.setPendingDefeatEnabled(true);

            // increment to a new in-play id if we're entering play, indicating that we are now a new "copy" of this card (SWU 8.6.4)
            if (!EnumHelpers.isPlay(prevZone)) {
                this.mostRecentInPlayIdValue += 1;
            }
        } else {
            this.setPendingDefeatEnabled(false);

            // if we're moving from a visible zone (discard, capture) to a hidden zone, increment the in-play id to represent the loss of information (card becomes a new copy)
            if (EnumHelpers.isHiddenFromOpponent(this.zoneName, RelativePlayer.Self) && !EnumHelpers.isHiddenFromOpponent(prevZone, RelativePlayer.Self)) {
                this.mostRecentInPlayIdValue += 1;
            }
        }
    }

    protected override validateCardAbilities(abilities: TriggeredAbility[], cardText?: string) {
        if (!this.hasImplementationFile || cardText == null) {
            return;
        }

        Contract.assertFalse(
            !this.disableWhenDefeatedCheck &&
            cardText && Helpers.hasSomeMatch(cardText, /(?:^|(?:[\n/]))When Defeated/gi) &&
            !abilities.some((ability) => ability.isWhenDefeated),
            `Card ${this.internalName} has one or more 'When Defeated' keywords in its text but no corresponding ability definition or set property 'disableWhenDefeatedCheck' to true on card implementation`
        );
        Contract.assertFalse(
            !this.disableOnAttackCheck &&
            cardText && Helpers.hasSomeMatch(cardText, /(?:^|(?:[\n/]))On Attack\b/gi) &&
            !abilities.some((ability) => ability.isOnAttackAbility),
            `Card ${this.internalName} has one or more 'On Attack' keywords in its text but no corresponding ability definition or set property 'disableOnAttackCheck' to true on card implementation`
        );
        Contract.assertFalse(
            !this.disableWhenPlayedCheck &&
            cardText && Helpers.hasSomeMatch(cardText, /(?:^|(?:[\n/]))When Played\b/gi) &&
            !abilities.some((ability) => ability.isWhenPlayed),
            `Card ${this.internalName} has one or more 'When Played' keywords in its text but no corresponding ability definition or set property 'disableWhenPlayedCheck' to true on card implementation`
        );
        Contract.assertFalse(  // TODO: And this???
            !this.disableWhenPlayedUsingShift &&
            cardText && Helpers.hasSomeMatch(cardText, /(?:^|(?:[\n/]))When you play this character, if you used Shift\b/gi) &&
            !abilities.some((ability) => ability.isWhenPlayedUsingShift),
            `Card ${this.internalName} has one or more 'When Played using Shift' keywords in its text but no corresponding ability definition or set property 'disableWhenPlayedUsingShift' to true on card implementation`
        );
    }

    // ******************************************** UNIQUENESS MANAGEMENT ********************************************
    public registerPendingUniqueDefeat() {
        Contract.assertTrue(this.getDuplicatesInPlayForController().length > 0);

        this.pendingDefeatFlag = true;
        this.disableOngoingEffectsForDefeatFlag = true;
    }

    public checkUnique() {
        Contract.assertTrue(this.unique);

        // need to filter for other cards that have unique = true since Clone will create non-unique duplicates
        const numUniqueDuplicatesInPlay = this.getDuplicatesInPlayForController().length;
        if (numUniqueDuplicatesInPlay === 0) {
            return;
        }

        const unitDisplayName = this.title + (this.subtitle ? ', ' + this.subtitle : '');

        const selector = CardSelectorFactory.create({
            mode: TargetMode.Exactly,
            numCards: numUniqueDuplicatesInPlay,
            zoneFilter: WildcardZoneName.AnyPlay,
            controller: RelativePlayer.Self,
            cardCondition: (card: InPlayCard) =>
                card.unique && card.title === this.title && card.subtitle === this.subtitle && !card.pendingDefeat,
        });

        const chooseDuplicateToDefeatPromptProperties: ISelectCardPromptProperties = {
            activePromptTitle: `Choose which ${numUniqueDuplicatesInPlay > 1 ? 'copies' : 'copy'} of ${unitDisplayName} to defeat`,
            waitingPromptTitle: `Waiting for opponent to choose which ${numUniqueDuplicatesInPlay > 1 ? 'copies' : 'copy'} of ${unitDisplayName} to defeat`,
            source: 'Unique rule',
            isOpponentEffect: false,
            selectCardMode: numUniqueDuplicatesInPlay > 1 ? SelectCardMode.Multiple : SelectCardMode.Single,
            selector: selector,
            onSelect: (cardOrCards) => {
                if (Array.isArray(cardOrCards)) {
                    for (const card of cardOrCards) {
                        Contract.assertTrue(card.canBeInPlay(), `Card ${card.title} is not a IInPlayCard`);
                        this.resolveUniqueDefeat(card);
                    }
                    this.game.addMessage(
                        '{0} defeats {1} {2} of {3} due to the uniqueness rule',
                        this.controller, cardOrCards.length, cardOrCards.length > 1 ? 'copies' : 'copy', this
                    );
                    return true;
                }
                Contract.assertTrue(cardOrCards.canBeInPlay(), `Card ${cardOrCards.title} is not a IInPlayCard`);
                this.game.addMessage(
                    '{0} defeats 1 copy of {1} due to the uniqueness rule',
                    this.controller, this
                );
                return this.resolveUniqueDefeat(cardOrCards);
            }
        };
        this.game.promptForSelect(this.controller, chooseDuplicateToDefeatPromptProperties);
    }

    private getDuplicatesInPlayForController() {
        return this.controller.getDuplicatesInPlay(this).filter(
            (duplicateCard) => duplicateCard.unique && !duplicateCard.pendingDefeat
        );
    }

    private resolveUniqueDefeat(duplicateToDefeat: IInPlayCard) {
        throw new Error('IInPlayCard.resolveUniqueDefeat: Not implemented');
        // const duplicateDefeatSystem = new FrameworkDefeatCardSystem({ defeatSource: DefeatSourceType.UniqueRule, target: duplicateToDefeat });
        // this.game.addSubwindowEvents(duplicateDefeatSystem.generateEvent(this.game.getFrameworkContext()));

        // duplicateToDefeat.registerPendingUniqueDefeat();

        return true;
    }
}
