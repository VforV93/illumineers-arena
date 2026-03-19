import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, GainLoreType, RelativePlayer } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPlayedThisPhaseWatcher } from '../../../stateWatchers/CardsPlayedThisPhaseWatcher';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import type { ILocationCard } from '../../../core/card/propertyMixins/LocationProperties';

// rules_text: TEAMWORK For each character you have here, you pay 1 less for the first action you play each turn. A LOT TO LEARN Whenever you play a second action in a turn, gain 3 lore.

export default class OwlIslandSecludedEntrance extends LocationCard {
    private cardsPlayedThisPhaseWatcher: CardsPlayedThisPhaseWatcher;

    protected override getImplementationId() {
        return {
            id: '102_AZS',
            internalName: 'owl island_secluded entrance',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPlayedThisPhaseWatcher = AbilityHelper.stateWatchers.cardsPlayedThisPhase(registrar, this);
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[TEAMWORK] For each character you have here, you pay 1 less for the first action you play each turn.',
            condition: (context) => context.source.charactersIn.length > 0,
            targetController: RelativePlayer.Self,
            ongoingEffect: AbilityHelper.ongoingEffects.decreaseCost({
                cardTypeFilter: CardType.Action,
                amount: (_card, _player, context) => (context.source as ILocationCard).charactersIn?.length ?? 0,
                limit: AbilityLimit.perRound(1),
            }),
        });

        registrar.addTriggeredAbility({
            title: '[A LOT TO LEARN] Whenever you play a second action in a turn, gain 3 lore.',
            when: {
                onCardPlayed: (event, context) => {
                    if (!event.card.isAction() || event.player !== context.source.owner) {
                        return false;
                    }
                    const actionsPlayedByOwner = this.cardsPlayedThisPhaseWatcher.getCardsPlayed(
                        (entry) => entry.playedBy === context.source.owner && entry.card.isAction()
                    );
                    return actionsPlayedByOwner.length === 2;
                },
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 3, type: GainLoreType.Other }),
        });
    }
}
