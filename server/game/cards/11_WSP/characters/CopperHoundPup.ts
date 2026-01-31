import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class CopperHoundPup extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '85_WSP',
            internalName: 'copper_hound pup'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[FOUND YA] When you play this character, chosen player reveals their hand.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects((context) => ({
                amountOfChoices: 1,
                choices: () => ({
                    ['Yourself']: AbilityHelper.immediateEffects.reveal({
                        target: context.player.hand,
                        useDisplayPrompt: true,
                        promptedPlayer: RelativePlayer.Opponent,
                        activePromptTitle: 'Your hand'
                    }),
                    ['Opponent']: AbilityHelper.immediateEffects.reveal({
                        target: context.player.opponent.hand,
                        useDisplayPrompt: true,
                        promptedPlayer: RelativePlayer.Self,
                        activePromptTitle: 'Opponent\'s hand'
                    })
                })
            }))
        });
    }
}
