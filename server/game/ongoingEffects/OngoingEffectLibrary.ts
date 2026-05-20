import type { Subtype } from '../core/Constants';
import { EffectName, type SubtypeFilter } from '../core/Constants';
import type { Card } from '../core/card/Card';
import type { IIncreaseOrDecreaseCostAdjusterProperties } from '../core/cost/CostAdjuster';
import { CostAdjustType } from '../core/cost/CostAdjuster';
import type { CalculateOngoingEffect } from '../core/ongoingEffect/effectImpl/DynamicOngoingEffectImpl';
import { GainAbility } from '../core/ongoingEffect/effectImpl/GainAbility';
import { GainKeyword } from '../core/ongoingEffect/effectImpl/GainKeyword';
import { OngoingEffectValueWrapperBase } from '../core/ongoingEffect/effectImpl/OngoingEffectValueWrapper';
import type { PlayFromDiscardProperties } from '../core/ongoingEffect/effectImpl/PlayFromDiscardProperties';
import type { StatsModifier } from '../core/ongoingEffect/effectImpl/StatsModifier';
import StatsModifierWrapper from '../core/ongoingEffect/effectImpl/StatsModifierWrapper';
import { asThunk, OngoingEffectBuilder } from '../core/ongoingEffect/OngoingEffectBuilder';
import * as Helpers from '../core/utils/Helpers';
import type { IAbilityPropsWithType, IDamageModificationEffectAbilityPropsWithType, ITriggeredAbilityProps, KeywordNameOrProperties } from '../Interfaces';
import { cardCannot } from './CardCannot';
import { modifyCost } from './ModifyCost';
import { playerCan } from './playerCan';
import { playerCannot } from './playerCannot';


export = {
    gainSubtype: (subtype: Subtype) => OngoingEffectBuilder.card.static(EffectName.GainSubtype,
        asThunk((game) => new OngoingEffectValueWrapperBase(game, subtype, { format: 'give the {0} classification', args: [Helpers.capitalize(subtype)] }))
    ),
    gainAbility: (properties: IAbilityPropsWithType) => OngoingEffectBuilder.card.static(EffectName.GainAbility, asThunk((game) => new GainAbility(game, properties))),
    gainDamageModificationAbility: (properties: IDamageModificationEffectAbilityPropsWithType) =>
        OngoingEffectBuilder.card.static(EffectName.GainAbility, asThunk((game) => new GainAbility(game, properties))),
    canAttackReadyCharacters: (filter?: SubtypeFilter | ((card: Card) => boolean)) => {
        if (filter !== undefined) {
            return OngoingEffectBuilder.card.static(EffectName.CanAttackReadyCharacters, filter);
        }
        return OngoingEffectBuilder.card.static(EffectName.CanAttackReadyCharacters);
    },
    // TODO BUG: if multiple cards gain keywords from the same effect and one of them is blanked, they will all be blanked
    gainKeyword: (keywordOrKeywordProperties: KeywordNameOrProperties | CalculateOngoingEffect<KeywordNameOrProperties>) => {
        switch (typeof keywordOrKeywordProperties) {
            case 'function':
                return OngoingEffectBuilder.card.dynamic(EffectName.GainKeyword,
                    (target, context) => new GainKeyword(target.game, keywordOrKeywordProperties(target, context)));
            default:
                return OngoingEffectBuilder.card.static(EffectName.GainKeyword, asThunk((game) => new GainKeyword(game, keywordOrKeywordProperties)));
        }
    },
    loseKeyword: (keywordOrKeywordProperties: KeywordNameOrProperties) =>
        OngoingEffectBuilder.card.static(EffectName.LoseKeyword, asThunk((game) => new GainKeyword(game, keywordOrKeywordProperties))),
    modifyStats: (modifier: StatsModifier | CalculateOngoingEffect<StatsModifier>) => {
        switch (typeof modifier) {
            case 'function':
                return OngoingEffectBuilder.card.dynamic(EffectName.ModifyStats, modifier);
            default:
                return OngoingEffectBuilder.card.static(
                    EffectName.ModifyStats,
                    asThunk((game) => new OngoingEffectValueWrapperBase(game, modifier, { format: 'give {0}', args: [StatsModifierWrapper.statsModifierDescription(modifier)] }))
                );
        }
    },

    strengthFloorAtPrinted: () => OngoingEffectBuilder.card.static(EffectName.StrengthFloor, {}),
    useWillpowerForChallengeDamage: () =>
        OngoingEffectBuilder.card.static(EffectName.UseWillpowerForChallengeDamage, {}),
    canPlayFromDiscard: (properties: PlayFromDiscardProperties = {}) => OngoingEffectBuilder.card.static(EffectName.CanPlayFromDiscard, properties),
    canPlayCharactersFromUnder: () => OngoingEffectBuilder.card.static(EffectName.CanPlayCharactersFromUnder, {}),
    mustQuest: () => OngoingEffectBuilder.card.static(EffectName.MustQuest, {}),
    canQuestWhileFresh: () => OngoingEffectBuilder.card.static(EffectName.CanQuestWhileFresh, {}),

    cardCannot,
    playerCan,
    playerCannot,

    /** Sets the maximum number of characters this player can ready during the next Regroup phase (they choose which ones). */
    setMaxCharactersToReadyDuringRegroup: (max: number) => OngoingEffectBuilder.player.static(EffectName.MaxCharactersToReadyDuringRegroup, max),
    delayedEffect: (properties: ITriggeredAbilityProps) => OngoingEffectBuilder.card.static(EffectName.DelayedEffect, properties),
    decreaseCost: (properties: Omit<IIncreaseOrDecreaseCostAdjusterProperties, 'costAdjustType'>) => modifyCost({ costAdjustType: CostAdjustType.Decrease, ...properties }),
};