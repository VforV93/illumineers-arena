import type { ICardDataJson } from '../../../../utils/cardData/CardDataInterfaces';
import type { PlayerOrCardAbility } from '../../ability/PlayerOrCardAbility';
import PreEnterPlayAbility from '../../ability/PreEnterPlayAbility';
import type { Player } from '../../Player';
import type { ICardState } from '../Card';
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
    exerted: boolean | null;
}

/**
 * Subclass of {@link Card} that represents shared features of all non-base cards.
 * Implements the basic pieces for a card to be able to be played (non-leader) or deployed (leader),
 * as well as exhausted status.
 */
export class PlayableCard<T extends IPlayableCardState = IPlayableCardState> extends Card<T> implements ICardWithExertProperty {
    protected preEnterPlayAbilities: PreEnterPlayAbility[] = [];

    /**
     * Cached result of `getPlayCardActions()` for the current zone.
     * `getPlayCardActions()` is a factory that builds new action instances on every call.
     * Caching here ensures that all callers within the same zone (ActionWindow and directAction)
     * share the same instances and therefore the same UUIDs, enabling correct UUID-based routing.
     * Invalidated in `initializeForCurrentZone` whenever the card changes zone.
     */
    private _playCardActionsCache: PlayCardAction[] | null = null;

    public get exerted(): boolean {
        this.assertPropertyEnabledForZone(this.state.exerted, 'exerted');
        return this.state.exerted;
    }

    public set exerted(val: boolean) {
        this.assertPropertyEnabledForZone(this.state.exerted, 'exerted');
        this.state.exerted = val;
    }

    // see Card constructor for list of expected args
    public constructor(owner: Player, cardData: ICardDataJson) {
        super(owner, cardData);
    }

    public override getActions(): PlayerOrCardAbility[] {
        return super.getActions()
            .concat(this._getStablePlayCardActions())
            .concat(new InkAction(this.game, this, {}));
    }

    /**
     * Returns the cached play card actions for the current zone, building them on first access.
     * Uses a cache so that every call to `getActions()` within the same zone returns the same
     * instances (same UUIDs). Only `getPlayCardActions(propertyOverrides)` with explicit overrides
     * (e.g. Shift/Sing targeting) bypasses the cache and builds fresh instances.
     */
    private _getStablePlayCardActions(): PlayCardAction[] {
        if (!this._playCardActionsCache) {
            this._playCardActionsCache = this.getPlayCardActions();
        }
        return this._playCardActionsCache;
    }

    protected override initializeForCurrentZone(prevZone?: ZoneName): void {
        // Zone changed — the set of available play card actions may be different.
        this._playCardActionsCache = null;
        super.initializeForCurrentZone(prevZone);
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

        // TODO remove this later!!!
        // if (this.zoneName === ZoneName.Inkwel && this.hasSomeKeyword(KeywordName.Smuggle)) {
        //     playCardActions = this.buildPlayCardActions(PlayType.Smuggle, propertyOverrides);
        // }

        if (this.zoneName === ZoneName.Discard) {
            if (this.hasOngoingEffect(EffectName.CanPlayFromDiscard)) {
                playCardActions = this.buildPlayCardActions(PlayType.PlayFromOutOfPlay, propertyOverrides);
                // if (this.hasSomeKeyword(KeywordName.Piloting)) {  TODO remove this later!!!
                //     playCardActions = playCardActions.concat(this.buildPlayCardActions(PlayType.Piloting, propertyOverrides));
                // }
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
        // Contract.assertFalse( TODO fix this
        //     [ZoneName.Hand, ZoneName.SpaceArena, ZoneName.GroundArena].includes(this.zoneName),
        //     `Attempting to get "play from out of play" actions for card ${this.internalName} in invalid zone: ${this.zoneName}`
        // );

        const playCardActions = this.buildPlayCardActions(PlayType.PlayFromOutOfPlay, propertyOverrides);

        // TODO remove this later!!!
        // if (this.hasSomeKeyword(KeywordName.Piloting)) {
        //     playCardActions = playCardActions.concat(this.buildPlayCardActions(PlayType.Piloting, propertyOverrides));
        // }

        return playCardActions;
    }

    public getPlayCardFromOutOfPlayShiftActions(propertyOverrides: IPlayCardActionOverrides = null) {
        return this.buildPlayCardActions(PlayType.PlayFromOutOfPlayShift, propertyOverrides);
    }

    protected buildPlayCardActions(playType: PlayType = PlayType.PlayFromHand, propertyOverrides: IPlayCardActionOverrides = null): PlayCardAction[] {
        let defaultPlayAction: PlayCardAction = null;
        // if (playType === PlayType.Piloting) {  Add here the sing a song function?
        //     if (this.hasSomeKeyword(KeywordName.Piloting)) {
        //         defaultPlayAction = this.buildCheapestAlternatePlayAction(propertyOverridesWithExploit, KeywordName.Piloting, playType);
        //     }
        // } else if (playType === PlayType.Smuggle) {
        //     if (this.hasSomeKeyword(KeywordName.Smuggle)) {
        //         defaultPlayAction = this.buildCheapestAlternatePlayAction(propertyOverridesWithExploit, KeywordName.Smuggle, playType);
        //     }
        if (playType === PlayType.PlayFromHandShift) {
            if (this.hasSomeKeyword(KeywordName.Shift)) {
                const shiftKeyword = this.getKeywordsWithCostValues(KeywordName.Shift)[0];  // TODO: only one Shift keyword
                defaultPlayAction = this.buildPlayCardAction({ ...propertyOverrides, playType, cardSubtype: shiftKeyword.targetCardSubtype, alternatePlayActionInkCost: shiftKeyword.inkcost,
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

    /** This will calculate the cheapest possible play action for alternate play costs such as Smuggle or Piloting */
    protected buildCheapestAlternatePlayAction(propertyOverrides: IPlayCardActionOverrides = null, keyword: KeywordName, playType: PlayType) {
        Contract.assertTrue(this.hasSomeKeyword(keyword));

        // TODO: is this needed?
        // // find all keywords, filtering out any with additional ability costs as those will be implemented manually (e.g. First Light)
        // const keywords = this.getKeywordsWithCostValues(keyword)
        //     .filter((keyword) => !keyword.additionalCosts);

        // const alternatePlayActions = keywords.map((keywordWithCostValue) => {
        //     const alternateActionProps: IAlternatePlayActionProperties = {  // TODO: rename this to inkColors?
        //         ...propertyOverrides,
        //         playType: playType,
        //         alternatePlayActionInkCost: keywordWithCostValue.inkcost
        //     };

        //     return this.buildPlayCardAction(alternateActionProps);
        // });

        // return KeywordHelpers.getCheapestPlayAction(playType, alternatePlayActions);
    }

    // can't do abstract due to mixins
    public buildPlayCardAction(properties: IPlayCardActionProperties): PlayCardAction {
        // Contract.fail('This method should be overridden by the subclass');
        return null;
    }

    public exert() {
        this.assertPropertyEnabledForZone(this.state.exerted, 'exerted');
        this.state.exerted = true;
    }


    public ready() {
        this.assertPropertyEnabledForZone(this.state.exerted, 'exerted');
        this.state.exerted = false;
    }

    public override canBeExerted(): this is IPlayableCard {
        return true;
    }

    public override getSummary(activePlayer: Player, overrideHidden: boolean = false) {
        const baseSummary = super.getSummary(activePlayer, overrideHidden);

        let printedCost: number | undefined;
        let cost: number | undefined;
        if (this.hasCost()) {
            printedCost = this.printedCost;
            // For cards in hand, compute the effective cost with any active cost reducers.
            // For cards in other zones (in play, discard, etc.) fall back to the printed cost.
            // NOTE: getPlayCardActions() creates fresh action instances (new UUIDs) on every call, so we
            // only call it here for the cost computation; we never use the returned UUIDs for matching.
            const firstPlayAction = this.getPlayCardActions().find((a) => a.playType === PlayType.PlayFromHand);
            cost = firstPlayAction
                ? firstPlayAction.getAdjustedCost(firstPlayAction.createContext())
                : printedCost;

            // Alternate play abilities (e.g. Belle's "WHAT A MESS") are tagged isAlternatePlay:true in
            // the legal activated-abilities map by ActionWindow. Reading UUIDs from there guarantees we
            // use the same instances that directAction will look up — no UUID mismatch.
            const legalAlternatePlays = activePlayer
                .getLegalActivatedAbilitiesForCard(this.uuid)
                ?.filter((a) => a.isAlternatePlay);
            if (legalAlternatePlays && legalAlternatePlays.length > 0) {
                const alternatePlays = legalAlternatePlays.map((a) => ({
                    abilityType: 'alternatePlay' as const,
                    title: a.title,
                    gained: false,
                    abilityUuid: a.abilityUuid,
                }));
                baseSummary.cardAbilities = [...(baseSummary.cardAbilities ?? []), ...alternatePlays];
            }
        }

        return { ...baseSummary, exerted: this.state.exerted, printedCost, cost, inkable: this.inkable };
    }

    public override getCardState(): any {
        return { ...super.getCardState(),
            exerted: this.state.exerted };
    }

    protected setExertEnabled(enabledStatus: boolean) {
        this.state.exerted = enabledStatus ? true : null;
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
    protected generateIgnoreAllAspectPenaltiesAbilityProps(properties: any): IConstantAbilityProps {  //  : IIgnoreAllAspectPenaltiesProps<this>  maybe to remove!
        const { title, condition, ...otherProps } = properties;

        throw new Error('PlayableCard.generateIgnoreAllAspectPenaltiesAbilityProps Not implemented');
        const costAdjusterProps: any = { // ICostAdjusterProperties  TODO
            ...this.buildCostAdjusterGenericProperties(),
            costAdjustType: 'ignoreAllAspects', // CostAdjustType.IgnoreAllAspects,
            ...otherProps
        };

        const effect = null; // OngoingEffectLibrary.ignoreAllAspectPenalties(costAdjusterProps);
        return this.buildCostAdjusterAbilityProps(condition, title, effect);
    }


    /** Create constant ability props on the card that decreases its cost under the given condition */
    protected generateIgnoreSpecificAspectPenaltiesAbilityProps(properties: any): IConstantAbilityProps {  //  : IIgnoreSpecificAspectPenaltyProps<this>  maybe to remove!
        const { title, ignoredAspect, condition, ...otherProps } = properties;

        throw new Error('PlayableCard.generateIgnoreSpecificAspectPenaltiesAbilityProps Not implemented');
        const costAdjusterProps: any = { // ICostAdjusterProperties
            ...this.buildCostAdjusterGenericProperties(),
            costAdjustType: 'ignoreSpecificAspects', // CostAdjustType.IgnoreSpecificAspects,
            ignoredAspect: ignoredAspect,
            ...otherProps
        };

        const effect = null; // OngoingEffectLibrary.ignoreSpecificAspectPenalties(costAdjusterProps);
        return this.buildCostAdjusterAbilityProps(condition, title, effect);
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