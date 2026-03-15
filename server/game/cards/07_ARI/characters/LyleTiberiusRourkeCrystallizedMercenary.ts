import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';

// rules_text: EXPLOSIVE Once during your turn, whenever a card is put into your inkwell, deal 2 damage to each character in play.
// flavor_text: He got what he wanted—just not the way he planned.

export default class LyleTiberiusRourkeCrystallizedMercenary extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '140_ARI',
            internalName: 'lyle tiberius rourke_crystallized mercenary',
        };
    }

    // Kept for symmetry with other watchers if needed later
    protected override setupStateWatchers (_registrar: StateWatcherRegistrar): void {}

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[EXPLOSIVE] Once during your turn, whenever a card is put into your inkwell, deal 2 damage to each character in play.',
            limit: AbilityHelper.limit.perRound(1),
            when: {
                [EventName.OnCardInked]: (event, context) =>
                    event.player === context.player &&
                    context.source.owner === context.game.actionPhaseActivePlayer
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const allCharacters = [
                    ...context.player.getPlayCharacters(),
                    ...context.player.opponent.getPlayCharacters()
                ];

                return allCharacters.map((character) =>
                    AbilityHelper.immediateEffects.damage(() => ({
                        amount: 2,
                        target: character
                    }))
                );
            })
        });
    }
}
