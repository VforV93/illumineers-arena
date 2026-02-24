import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LOOKING FOR FRIENDS Whenever you play another character, look at the top card of your deck. Put it on either the top or the bottom of your deck.
export default class FlowerShySkunk extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '76_JAF',
            internalName: 'flower_shy skunk',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LOOKING FOR FRIENDS] Whenever you play another character, look at the top card of your deck. Put it on either the top or the bottom of your deck.',
            when: {
                onCardPlayed: (event, context) =>
                    event.player === context.source.owner &&
                    event.card.isCharacter() &&
                    event.card !== context.source,
            },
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

