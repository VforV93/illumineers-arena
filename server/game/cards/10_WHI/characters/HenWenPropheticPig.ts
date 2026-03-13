import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: FUTURE SIGHT Whenever this character quests, look at the top card of your deck. Put it on either the top or the bottom of your deck.

export default class HenWenPropheticPig extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '138_WHI',
            internalName: 'hen wen_prophetic pig',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[FUTURE SIGHT] Whenever this character quests, look at the top card of your deck. Put it on either the top or the bottom of your deck.',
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
