import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
// rules_text: EXPLOSIVE Once during your turn, whenever a card is put into your inkwell, deal 2 damage to each character in play.
// flavor_text: He got what he wanted—just not the way he planned.

export default class LyleTiberiusRourkeCrystallizedMercenary extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '140_ARI',
            internalName: 'lyle tiberius rourke_crystallized mercenary',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[EXPLOSIVE] Once during your turn, whenever a card is put into your inkwell, deal 2 damage to each character in play.',
            limit: this.game.abilityLimit.perRound(1),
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
