import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: I GOT TO BE GOING — If you've played 2 or more actions this turn, draw a card.
// flavor_text: Discovered in the lost Sea Duck, it looked good as new.

export default class Airfoil extends ItemCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId () {
        return {
            id: '97_INK',
            internalName: 'airfoil',
        };
    }

    public override setupStateWatchers (registrar: StateWatcherRegistrar) {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[I GOT TO BE GOING] <EXERT> — If you\'ve played 2 or more actions this turn, draw a card.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => {
                    const actionsPlayed = this.cardsPlayedThisPhaseWatcher.getCardsPlayed(
                        (entry) => entry.playedBy === context.player && entry.card.isAction()
                    );
                    return actionsPlayed.length >= 2;
                },
                onTrue: AbilityHelper.immediateEffects.draw(),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
