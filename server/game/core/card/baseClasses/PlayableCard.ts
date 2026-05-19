import type { ICardDataJson } from '../../../../utils/cardData/CardDataInterfaces';
import type { PlayerOrCardAbility } from '../../ability/PlayerOrCardAbility';
import PreEnterPlayAbility from '../../ability/PreEnterPlayAbility';
import type { Player } from '../../Player';
import type { ICardState, AbilityTypeSummary } from '../Card';
import { Card } from '../Card';
import * as Contract from '../../utils/Contract';
import type { IPlayCardActionProperties, IPlayCardActionPropertiesBase, PlayCardAction } from '../../ability/PlayCardAction';
import type { InkColor } from '../../Constants';
import { CardType, KeywordName, RelativePlayer, TargetMode } from '../../Constants';
import { EffectName, PlayType, WildcardRelativePlayer, WildcardZoneName, ZoneName } from '../../Constants';
import { KeywordWithNumericValue } from '../../ability/KeywordInstance';
import type { IAbilityPropsWithSystems, IConstantAbilityProps, IOngoingEffectGenerator, NumericKeywordName } from '../../../Interfaces';
import type { AbilityContext } from '../../ability/AbilityContext';
import type { IIncreaseOrDecreaseCostAdjusterProperties } from '../../cost/CostAdjuster';
import type { ICardWithCostProperty } from '../propertyMixins/Cost';
import type { UnderZone } from '../../zone/Under';
import { InkAction } from '../../../actions/InkAction';
import OngoingEffectLibrary from '../../../ongoingEffects/OngoingEffectLibrary';
import { registerStateBase } from '../../state/class-decorators';
import { statePrimitive } from '../../state/state-decorators';


export type IPlayCardActionOverrides = Omit<IPlayCardActionPropertiesBase, 'playType'>;

// required for mixins to be based on this class
export type PlayableCardConstructor<T extends IPlayableCardState = IPlayableCardState> = new (...args: any[]) => PlayableCard<T>;

export interface IDecreaseCostAbilityProps<TSource extends Card = Card> extends Omit<IIncreaseOrDecreaseCostAdjusterProperties, 'cardTypeFilter' | 'match' | 'costAdjustType'> {
    title: string;
    condition?: (context: AbilityContext<TSource>) => boolean;
}

export interface IIgnoreAllAspectPenaltiesProps<TSource extends Card = Card> extends Omit<any, 'cardTypeFilter' | 'match' | 'costAdjustType'> { // IIgnoreAllAspectsCostAdjusterProperties
    title: string;
    condition?: (context: AbilityContext<TSource>) => boolean;
}

export interface IIgnoreSpecificAspectPenaltyProps<TSource extends Card = Card> extends Omit<any, 'cardTypeFilter' | 'match' | 'costAdjustType'> { // IIgnoreSpecificAspectsCostAdjusterProperties
    title: string;
    ignoredAspect: InkColor;
    condition?: (context: AbilityContext<TSource>) => boolean;
}

export interface ICardWithExertProperty extends Card {
    get exerted(): boolean;
    set exerted(value: boolean);
    exert();
    ready();
}

export interface IPlayableCard extends ICardWithExertProperty, ICardWithCostProperty {
    getPlayCardActions(propertyOverrides?: IPlayCardActionOverrides): PlayCardAction[];
    getPlayCardFromOutOfPlayActions(propertyOverrides?: IPlayCardActionOverrides);
    getPlayCardFromOutOfPlayShiftActions(propertyOverrides?: IPlayCardActionOverrides): PlayCardAction[];
    buildPlayCardAction(properties: IPlayCardActionProperties): PlayCardAction;
}

export interface IPlayableCardState extends ICardState {
    exertedFlag: boolean | null;
}

/**
 * Subclass of {@link Card} that represents shared features of all non-base cards.
 * Implements the basic pieces for a card to be able to be played (non-leader) or deployed (leader),
 * as well as exhausted status.
 */
@registerStateBase()
export class PlayableCard<T extends IPlayableCardState = IPlayableCardState> extends Card<T> implements ICardWithExertProperty {
    protected preEnterPlayAbilities: PreEnterPlayAbility[] = [];

    @statePrimitive() protected accessor exertedFlag: boolean | null = null;

    public get exerted(): boolean {
        const flag = this.exertedFlag;
        this.assertPropertyEnabledForZone(flag, 'exerted');
        if (flag == null) {
            // Unreachable post-assertion; satisfies TS narrowing without `!`.
            return false;
        }
        return flag;
    }

    public set exerted(val: boolean) {
        this.assertPropertyEnabledForZone(this.exertedFlag, 'exerted');
        this.exertedFlag = val;
    }

    // see Card constructor for list of expected args
    public constructor(owner: Player, cardData: ICardDataJson) {
        super(owner, cardData);
    }

    public override getActions(): PlayerOrCardAbility[] {
        return super.getActions()
            .concat(this.getPlayCardActions())
            .concat(new InkAction(this.game, this, {}));
    }

    /**
     * Get the available "play card" actions for this card in its current zone. If `propertyOverrides` is provided, will generate the actions using the included overrides.
     *
     * Note that if the card is currently in an out-of-play zone, by default this will return nothing since cards cannot be played from out of play in normal circumstances.
     * If using an ability to grant an out-of-play action, use `getPlayCardFromOutOfPlayActions` which will generate the appropriate actions.
     */
    public getPlayCardActions(propertyOverrides: IPlayCardActionOverrides = null): PlayCardAction[] {
        let playCardActions: PlayCardAction[] = [];

        if (this.zoneName === ZoneName.Hand) {
            playCardActions = playCardActions.concat(this.buildPlayCardActions(PlayType.PlayFromHand, propertyOverrides));
            if (this.hasSomeKeyword(KeywordName.Shift)) {
                playCardActions = playCardActions.concat(this.buildPlayCardActions(PlayType.PlayFromHandShift, propertyOverrides));
            }
            if (this.isSong()) {
                playCardActions = playCardActions.concat(this.buildPlayCardActions(PlayType.PlayFromHandSing, propertyOverrides));
                if (this.hasSomeKeyword(KeywordName.SingTogether)) {
                    playCardActions = playCardActions.concat(this.buildPlayCardActions(PlayType.PlayFromHandSingTogether, propertyOverrides));
                }
            }
        }

        if (this.zoneName === ZoneName.Discard) {
            if (this.hasOngoingEffect(EffectName.CanPlayFromDiscard)) {
                playCardActions = this.buildPlayCardActions(PlayType.PlayFromOutOfPlay, propertyOverrides);
            }
        }

        if (this.zoneName === ZoneName.Under && this.isCharacter()) {
            const underZoneController = (this.zone as UnderZone).controller;
            if (underZoneController.hasOngoingEffect(EffectName.CanPlayCharactersFromUnder)) {
                playCardActions = playCardActions.concat(this.buildPlayCardActions(PlayType.PlayFromOutOfPlay, propertyOverrides));
            }
        }

        return playCardActions;
    }

    /**
     * Get the available "play card" actions for this card in the current out-of-play zone.
     * This will generate an action to play the card from out of play even if it would normally not have one available.
     *
     * If `propertyOverrides` is provided, will generate the actions using the included overrides.
     */
    public getPlayCardFromOutOfPlayActions(propertyOverrides: IPlayCardActionOverrides = null) {
        const playCardActions = this.buildPlayCardActions(PlayType.PlayFromOutOfPlay, propertyOverrides);

        return playCardActions;
    }

    public getPlayCardFromOutOfPlayShiftActions(propertyOverrides: IPlayCardActionOverrides = null) {
        return this.buildPlayCardActions(PlayType.PlayFromOutOfPlayShift, propertyOverrides);
    }

    protected buildPlayCardActions(playType: Exclude<PlayType, PlayType.PlayFromHandOrShift> = PlayType.PlayFromHand, propertyOverrides: IPlayCardActionOverrides = null): PlayCardAction[] {
        let defaultPlayAction: PlayCardAction = null;
        if (playType === PlayType.PlayFromHandShift) {
            if (this.hasSomeKeyword(KeywordName.Shift)) {
                const shiftKeyword = this.getKeywordsWithCostValues(KeywordName.Shift)[0];  // TODO: only one Shift keyword
                defaultPlayAction = this.buildPlayCardAction({ ...propertyOverrides, playType, cardSubtype: shiftKeyword.targetCardSubtype, alternatePlayActionInkCost: shiftKeyword.inkcost, discardCardTypeFilter: shiftKeyword.discardCardTypeFilter,
                    targetMode: TargetMode.Single, // attachTargetCondition: (attachTarget: Card, context: AbilityContext) => attachTarget.type === CardType.Character,
                    targetResolver: { mode: TargetMode.Single, cardTypeFilter: CardType.Character, controller: RelativePlayer.Self } });
            }
        } else if (playType === PlayType.PlayFromOutOfPlayShift) {
            if (this.hasSomeKeyword(KeywordName.Shift)) {
                const shiftKeyword = this.getKeywordsWithCostValues(KeywordName.Shift)[0];  // TODO: only one Shift keyword
                defaultPlayAction = this.buildPlayCardAction({ ...propertyOverrides, playType, cardSubtype: shiftKeyword.targetCardSubtype, alternatePlayActionInkCost: 0,
                    targetMode: TargetMode.Single,
                    targetResolver: { mode: TargetMode.Single, cardTypeFilter: CardType.Character, controller: RelativePlayer.Self } });
            }
        } else if (playType === PlayType.PlayFromHandSing) {
            Contract.assertTrue(this.hasCost());
            const singValue = this.cost;
            defaultPlayAction = this.buildPlayCardAction({ ...propertyOverrides, playType, alternatePlayActionInkCost: 0, singValue: singValue });
        } else if (playType === PlayType.PlayFromHandSingTogether) {
            const singValue = this.getNumericKeywordTotal(KeywordName.SingTogether);
            defaultPlayAction = this.buildPlayCardAction({ ...propertyOverrides, playType, alternatePlayActionInkCost: 0, singValue: singValue });
        } else {
            defaultPlayAction = this.buildPlayCardAction({ ...propertyOverrides, playType });
        }

        // if there's not a basic play action available for the requested play type, return nothing
        if (defaultPlayAction == null) {
            return [];
        }

        const actions: PlayCardAction[] = [defaultPlayAction];

        return actions;
    }

    // can't do abstract due to mixins
    public buildPlayCardAction(properties: IPlayCardActionProperties): PlayCardAction {
        // Contract.fail('This method should be overridden by the subclass');
        return null;
    }

    public exert() {
        this.assertPropertyEnabledForZone(this.exertedFlag, 'exerted');
        this.exertedFlag = true;
    }


    public ready() {
        this.assertPropertyEnabledForZone(this.exertedFlag, 'exerted');
        this.exertedFlag = false;
    }

    public override canBeExerted(): this is IPlayableCard {
        return true;
    }

    public override getSummary(activePlayer: Player, overrideHidden: boolean = false) {
        const baseSummary = super.getSummary(activePlayer, overrideHidden);

        // The base class returns a minimal facedown object (no `id` field) for cards hidden from
        // the requesting player (e.g. cards in the opponent's hand or deck).  In that case we must
        // not append cost or inkable — doing so would leak card identity information to the opponent.
        // Exerted is always null for hidden-zone cards and is safe to include for consistency.
        if (baseSummary.hidden === true) {
            return { ...baseSummary, exerted: this.exertedFlag };
        }

        let printedCost: number | undefined;
        let cost: number | undefined;
        if (this.hasCost()) {
            printedCost = this.printedCost;
            // For cards in hand, compute the effective cost with any active cost reducers.
            // For cards in other zones (in play, discard, etc.) fall back to the printed cost.
            const firstPlayAction = this.getPlayCardActions().find((a) => a.playType === PlayType.PlayFromHand);
            cost = firstPlayAction
                ? firstPlayAction.getAdjustedCost(firstPlayAction.createContext())
                : printedCost;

            // Alternate play abilities (e.g. Belle's "WHAT A MESS") are tagged isAlternatePlay:true in
            // the legal activated-abilities map by ActionWindow. Reading UUIDs from there guarantees we
            // use the same instances that directAction will look up — no UUID mismatch.
            if (this.zoneName === ZoneName.Hand) {
                const legalAlternatePlays = activePlayer
                    .getLegalActivatedAbilitiesForCard(this.uuid)
                    ?.filter((a) => a.isAlternatePlay);
                if (legalAlternatePlays && legalAlternatePlays.length > 0) {
                    const alternatePlays = legalAlternatePlays.map((a) => ({
                        abilityType: 'alternatePlay' as AbilityTypeSummary,
                        title: a.title,
                        gained: false,
                        abilityUuid: a.abilityUuid,
                    }));
                    const cardAbilities = [...(baseSummary.cardAbilities ?? []), ...alternatePlays];
                    return { ...baseSummary, cardAbilities, exerted: this.exertedFlag, printedCost, cost, inkable: this.inkable };
                }
            }
        }

        return { ...baseSummary, exerted: this.exertedFlag, printedCost, cost, inkable: this.inkable };
    }

    public override getCardState(): any {
        return { ...super.getCardState(),
            exerted: this.exertedFlag };
    }

    protected setExertEnabled(enabledStatus: boolean) {
        this.exertedFlag = enabledStatus ? true : null;
    }


    /**
     * For the "numeric" keywords (e.g. Raid), finds all instances of that keyword that are active
     * for this card and adds up the total of their effect values.
     * @returns value of the total effect if enabled, `null` if the effect is not present
     */
    public getNumericKeywordTotal(keywordName: NumericKeywordName): number | null {
        let keywordValueTotal = 0;

        for (const keyword of this.keywords.filter((keyword) => keyword.name === keywordName)) {
            Contract.assertTrue(keyword instanceof KeywordWithNumericValue);
            keywordValueTotal += keyword.value;
        }

        const multipliers = this.getOngoingEffectValues(EffectName.MultiplyNumericKeyword)
            .filter((value) => value.keyword === keywordName)
            .map((value) => value.multiplier);

        for (const multiplier of multipliers) {
            keywordValueTotal *= multiplier;
        }

        return keywordValueTotal > 0 ? keywordValueTotal : null;
    }

    /** Create constant ability props on the card that decreases its cost under the given condition */
    protected generateDecreaseCostAbilityProps(properties: IDecreaseCostAbilityProps<this>): IConstantAbilityProps {
        const { title, condition, ...otherProps } = properties;

        const costAdjusterProps: any = { //  : ICostAdjusterProperties
            ...this.buildCostAdjusterGenericProperties(),
            costAdjustType: 'decrease', //  : CostAdjustType.Decrease,
            ...otherProps
        };

        const effect = OngoingEffectLibrary.decreaseCost(costAdjusterProps);
        return this.buildCostAdjusterAbilityProps(condition, title, effect);
    }


    /** Create constant ability props on the card that decreases its cost under the given condition */
    protected generateIgnoreAllAspectPenaltiesAbilityProps(properties: any): IConstantAbilityProps {
        throw new Error('PlayableCard.generateIgnoreAllAspectPenaltiesAbilityProps Not implemented');
    }


    /** Create constant ability props on the card that decreases its cost under the given condition */
    protected generateIgnoreSpecificAspectPenaltiesAbilityProps(properties: any): IConstantAbilityProps {
        throw new Error('PlayableCard.generateIgnoreSpecificAspectPenaltiesAbilityProps Not implemented');
    }

    protected createPreEnterPlayAbility<TSource extends Card = this>(properties: IAbilityPropsWithSystems<AbilityContext<TSource>>): PreEnterPlayAbility {
        return new PreEnterPlayAbility(this.game, this, Object.assign(this.buildGeneralAbilityProps('preEnterPlay'), properties));
    }

    private buildCostAdjusterGenericProperties() {
        return {
            cardTypeFilter: this.printedType,
            match: (card, adjusterSource) => card === adjusterSource
        };
    }

    private buildCostAdjusterAbilityProps(condition: (context: AbilityContext<this>) => boolean, title: string, ongoingEffect: IOngoingEffectGenerator): IConstantAbilityProps {
        const costAdjustAbilityProps: IConstantAbilityProps = {
            title,
            sourceZoneFilter: WildcardZoneName.Any,
            targetController: WildcardRelativePlayer.Any,
            condition,
            ongoingEffect
        };

        return costAdjustAbilityProps;
    }
}