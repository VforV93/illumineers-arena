import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { GainLoreType, Subtype } from '../../../core/Constants';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Simple, Elegant\ When you play this item, if you have a Hero character in play, gain 1 lore. \Suit Up\ {E}, 2 {I} — If you played a Hero character this turn, draw a card.

export default class SuperSuit extends ItemCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '66_WIL',
            internalName: 'super suit',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Simple, Elegant] When you play this item, if you have a Hero character in play, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters({ condition: (c) => c.hasSomeSubtype(Subtype.Hero) }).length > 0,
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });

        registrar.addActionAbility({
            title: '[Suit Up] <EXERT>, 2 <INK_COST> — If you played a Hero character this turn, draw a card.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(2)],
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) =>
                    this.cardsPlayedThisPhaseWatcher.getCardsPlayed(
                        (entry) => entry.playedBy === context.player && entry.card.isCharacter() && entry.card.hasSomeSubtype(Subtype.Hero)
                    ).length > 0,
                onTrue: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            }),
        });
    }
}
