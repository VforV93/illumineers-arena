import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: YOU'RE EXCUSED Whenever this character quests, look at the top card of your deck. Put it on either the top or the bottom of your deck.
// flavor_text: When I want your opinion, I will give it to you!

export default class YzmaAlchemist extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '60_TFC',
            internalName: 'yzma_alchemist',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[YOU\'RE EXCUSED] Whenever this character quests, look at the top card of your deck. Put it on either the top or the bottom of your deck.',
            immediateEffect: AbilityHelper.immediateEffects.lookAtAndChooseOption((context) => {
                const topCard = context.player.getTopCardOfDeck();
                return {
                    target: topCard,
                    perCardButtons: [
                        {
                            text: 'Put on top',
                            arg: 'top',
                            immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                        },
                        {
                            text: 'Put on bottom',
                            arg: 'bottom',
                            immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
                        },
                    ],
                };
            }),
        });
    }
}
