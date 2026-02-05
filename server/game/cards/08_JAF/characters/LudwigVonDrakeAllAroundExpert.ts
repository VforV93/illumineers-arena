import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LudwigVonDrakeAllAroundExpert extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '7_JAF',
            internalName: 'ludwig von drake_all-around expert'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SUPERIOR MIND] When you play this character, chosen opponent reveals their hand and discards a non-character card of your choice.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                return [
                    AbilityHelper.immediateEffects.reveal({
                        target: context.player.opponent.hand,
                        useDisplayPrompt: true,
                        promptedPlayer: RelativePlayer.Self,
                        activePromptTitle: 'Opponent\'s hand'
                    }),
                    AbilityHelper.immediateEffects.lookAtAndSelectCard((context) => ({
                        target: context.player.opponent.hand,
                        canChooseFewer: false,
                        immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
                        cardCondition: (card) => !card.isCharacter()
                    }))
                ];
            })
        });

        registrar.addWhenDefeatedAbility({
            title: '[LASTING LEGACY] When this character is banished, you may put this card into your inkwell facedown and exerted.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.inkCard()
        });
    }
}
