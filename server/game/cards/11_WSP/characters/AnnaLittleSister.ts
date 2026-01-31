import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class AnnaLittleSister extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '52_WSP',
            internalName: 'anna_little sister'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[UNEXPECTED DISCOVERY] When you play this character, you may put a card from chosen player\'s discard on the bottom of their deck.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Yourself']: AbilityHelper.immediateEffects.lookAtAndSelectCard((context) => ({
                        target: context.player.discard,
                        activePromptTitle: 'Choose a card from your discard to put on the bottom of your deck',
                        maxCards: 1,
                        canChooseFewer: true,
                        immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck()
                    })),
                    ['Opponent']: AbilityHelper.immediateEffects.lookAtAndSelectCard((context) => ({
                        target: context.player.opponent.discard,
                        activePromptTitle: 'Choose a card from opponent discard to put on the bottom of their deck',
                        maxCards: 1,
                        canChooseFewer: true,
                        immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck()
                    }))
                })
            })
        });
    }
}
