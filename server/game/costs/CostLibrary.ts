import type { AbilityContext } from '../core/ability/AbilityContext';
import type { ICost } from '../core/cost/ICost';
// import { MetaActionCost } from '../core/cost/MetaActionCost';
import type { InPlayCard } from '../core/card/baseClasses/InPlayCard';
import type { IAttackableCard } from '../core/card/CardInterfaces';
import type { ICardWithCostProperty } from '../core/card/propertyMixins/Cost';
// import type { CardTargetSystem } from '../core/gameSystem/CardTargetSystem';
// import { DefeatCardSystem } from '../gameSystems/DefeatCardSystem';
// import { DiscardSpecificCardSystem } from '../gameSystems/DiscardSpecificCardSystem';
// import { DamageSystem } from '../gameSystems/DamageSystem';
// import { MoveCardSystem } from '../gameSystems/MoveCardSystem';
// import { SelectCardSystem, type ISelectCardProperties } from '../gameSystems/SelectCardSystem';
import { ExertSystem } from '../gameSystems/ExertSystem';
// import { UseTheForceSystem } from '../gameSystems/UseTheForceSystem';
import type { DistributiveOmit } from '../core/utils/Helpers';
import { AbilityInkCost } from './AbilityInkCost';
import { GameSystemCost } from '../core/cost/GameSystemCost';
import { AbilityType, DamageType, DeckZoneDestination, RelativePlayer, ZoneName } from '../core/Constants';
import { DiscardSpecificCardSystem } from '../gameSystems/DiscardSpecificCardSystem';
import { MetaActionCost } from '../core/cost/MetaActionCost';
import type { ISelectCardProperties } from '../gameSystems/SelectCardSystem';
import { SelectCardSystem } from '../gameSystems/SelectCardSystem';
import type { CardTargetSystem } from '../core/gameSystem/CardTargetSystem';
import { DefeatCardSystem } from '../gameSystems/DefeatCardSystem';
import { MoveCardSystem } from '../gameSystems/MoveCardSystem';
import { ReadySystem } from '../gameSystems/ReadySystem';
import { DamageSystem } from '../gameSystems/DamageSystem';

export type SelectCostProperties<TContext extends AbilityContext = AbilityContext> = DistributiveOmit<ISelectCardProperties<TContext>, 'immediateEffect'>;  // ISelectCardProperties<TContext>

// TODO: we need to update the various cost generators to automatically inject { isCost: true } using additionalProperties so we don't have
// to do it explicitly in each method. However, that requires doing a pass to make sure that additionalProperties is being respected everywhere.
function getSelectCost<TContext extends AbilityContext = AbilityContext>(
    immediateEffect: CardTargetSystem<TContext>,
    properties: SelectCostProperties<TContext>,
    activePromptTitle: string
) {
    return new MetaActionCost<TContext>(
        new SelectCardSystem({ immediateEffect, ...properties, isCost: true }),
        activePromptTitle
    );
}

/**
 * Cost in which a player must pay a resource cost to activate an ability. Can be reduced by specific effects such as Starhawk.
 * IMPORTANT: this must be used _only_ for the cost part of an ability, not an effect.
 * For example, it should not be used for In Debt to Crimson Dawn.
 */
export function abilityActivationResourceCost<TContext extends AbilityContext<ICardWithCostProperty> = AbilityContext<ICardWithCostProperty>>(amount: number): ICost<TContext> {
    return new AbilityInkCost(AbilityType.Effect, amount);
}

/**
 * Cost that will exhaust the card that initiated the ability.
 */
export function exhaustSelf<TContext extends AbilityContext = AbilityContext>(): ICost<TContext> {
    return new GameSystemCost<TContext>(new ExertSystem<TContext>({ isCost: true }));
}

/**
 * Cost that will ready the card that initiated the ability.
 */
export function readySelf<TContext extends AbilityContext = AbilityContext>(): ICost<TContext> {
    return new GameSystemCost<TContext>(new ReadySystem<TContext>({ isCost: true }));
}

/**
 * Cost that will exhaust a unit
 */
export function exhaustFriendlyUnit<TContext extends AbilityContext = AbilityContext>(): ICost<TContext> {  // TODO: make this Exert!
    // return getSelectCost(new ExhaustSystem<TContext>({ isCost: true }), { controller: RelativePlayer.Self, cardTypeFilter: CardType.Character }, 'Choose a unit to exhaust');
    throw new Error('CostLibrary.exhaustFriendlyUnit is not implemented');
}
// TODO: maybe add ExertFriendlyItem???

/**
 * Cost that requires defeating a card that matches the passed condition
 * predicate function.
 */
export function defeat<TContext extends AbilityContext = AbilityContext>(properties: SelectCostProperties<TContext>): ICost<TContext> {
    return getSelectCost(new DefeatCardSystem<TContext>({ isCost: true }), properties, 'Choose a card to banish');
}

/**
 * Cost that requires defeating a specific card.
 */
export function defeatSpecific<TContext extends AbilityContext = AbilityContext>(target: InPlayCard): ICost<TContext> {
    // return new GameSystemCost<TContext>(new DefeatCardSystem<TContext>({ target, isCost: true }));
    throw new Error('CostLibrary.defeatSpecific is not implemented');
}

/**
 * Cost that requires defeating the card that initiated the ability
 */
export function defeatSelf<TContext extends AbilityContext = AbilityContext>(): ICost<TContext> {
    return new GameSystemCost<TContext>(new DefeatCardSystem<TContext>({ isCost: true }));
}

export function useTheForce<TContext extends AbilityContext = AbilityContext>(): ICost<TContext> {
    // return new GameSystemCost<TContext>(new UseTheForceSystem<TContext>({ isCost: true }));
    throw new Error('CostLibrary.useTheForce is not implemented');
}

/**
 * Cost that requires discard a card from hand that matches the passed condition predicate function.
 */
export function discardCardFromOwnHand<TContext extends AbilityContext = AbilityContext>(properties: SelectCostProperties<TContext> = {}): ICost<TContext> {
    return getSelectCost(new DiscardSpecificCardSystem<TContext>({ isCost: true }), { ...properties, zoneFilter: ZoneName.Hand, controller: RelativePlayer.Self }, 'Choose a card to discard');
}

/**
 * Cost that requires dealing the given amount of damage to a card that matches
 * the passed condition predicate function.
 */
export function dealDamage<TContext extends AbilityContext = AbilityContext>(amount: number, properties: SelectCostProperties<TContext>): ICost<TContext> {
    return getSelectCost(new DamageSystem<TContext>({ type: DamageType.Ability, amount: amount, isCost: true }), properties, `Choose a card to deal ${amount} damage to`);
}

/**
 * Cost that requires dealing the given amount of damage to the specified target.
 */
export function dealDamageSpecific<TContext extends AbilityContext = AbilityContext>(amount: number, target: IAttackableCard): ICost<TContext> {
    return new GameSystemCost<TContext>(new DamageSystem<TContext>({ type: DamageType.Ability, amount: amount, target, isCost: true }));
}

/**
 * Cost that will return to hand from the play area the card that initiated the ability
 */
export function returnSelfToHandFromPlay<TContext extends AbilityContext = AbilityContext>(): ICost<TContext> {
    // return new GameSystemCost<TContext>(new MoveCardSystem({ isCost: true, destination: ZoneName.Hand }));
    throw new Error('CostLibrary.returnSelfToHandFromPlay is not implemented');
}

/**
 * Cost that requires exerting card(s) that match the specified conditions.
 */
export function exertCards<TContext extends AbilityContext = AbilityContext>(properties: SelectCostProperties<TContext> = {}): ICost<TContext> {
    return getSelectCost(new ExertSystem<TContext>({ isCost: true }), properties, 'Choose a card to exert');
}

/**
 * Cost that requires choosing a card from your discard and putting it on the bottom of your deck.
 */
export function moveCardToBottomOfDeckFromOwnDiscard<TContext extends AbilityContext = AbilityContext>(properties: SelectCostProperties<TContext> = {}): ICost<TContext> {
    return getSelectCost(
        new MoveCardSystem<TContext>({ destination: DeckZoneDestination.DeckBottom, isCost: true }),
        { ...properties, zoneFilter: ZoneName.Discard, controller: RelativePlayer.Self },
        'Choose a card to put on bottom of your deck'
    );
}

