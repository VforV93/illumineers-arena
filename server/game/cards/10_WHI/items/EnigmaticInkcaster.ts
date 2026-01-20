import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { GainLoreType } from '../../../core/Constants';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class EnigmaticInkcaster extends ItemCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '100_WHI',
            internalName: 'enigmatic inkcaster',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[ITS OWN REWARD] — If you\'ve played 2 or more cards this turn, gain 1 lore.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => {
                    const cardsPlayed = this.cardsPlayedThisPhaseWatcher.getCardsPlayed((playedCardEntry) =>
                        playedCardEntry.playedBy === context.player);
                    return cardsPlayed.length >= 2;
                },
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}