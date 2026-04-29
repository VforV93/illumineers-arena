import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive (Only characters with Evasive can challenge this character.) WE CAN FIGURE THIS OUT At the start of your turn, choose one: • Each player draws a card. • Each player chooses and discards a card.

export default class KuzcoPanickedLlama extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '71_ARI',
            internalName: 'kuzco_panicked llama',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[WE CAN FIGURE THIS OUT] At the start of your turn, choose one:<ul><li>Each player draws a card.</li><li>Each player chooses and discards a card.</li></ul>',
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    'Each player draws a card.': AbilityHelper.immediateEffects.sequential([
                        AbilityHelper.immediateEffects.draw({
                            amount: 1
                        }),
                        AbilityHelper.immediateEffects.draw((context) => ({
                            target: context.player.opponent,
                            amount: 1
                        }))
                    ]),
                    'Each player chooses and discards a card.': AbilityHelper.immediateEffects.sequential([
                        AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                            target: context.player,
                            amount: 1
                        })),
                        AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                            target: context.player.opponent,
                            amount: 1
                        }))
                    ])
                })
            })
        });
    }
}
