import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { RelativePlayer } from '../../../core/Constants';

export default class KristoffsLute extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '133_WSP',
            internalName: 'kristoff\'s lute'
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[MOMENT OF INSPIRATION] <EXERT>, 2 <INK_COST> — Reveal the top card of your deck. You may play it as if it were in your hand. Otherwise, put it in your discard.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2)
            ],
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const topCard = context.player.getTopCardOfDeck();
                return [
                    AbilityHelper.immediateEffects.reveal({
                        target: topCard,
                        promptedPlayer: RelativePlayer.Self,
                        activePromptTitle: 'Reveal the top card of your deck',
                    }),
                    AbilityHelper.immediateEffects.lookAtAndChooseOption((context) => ({
                        target: context.player.getTopCardOfDeck(),
                        perCardButtons: [
                            {
                                text: 'Play',
                                arg: 'play',
                                immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                                    playAsType: context.player.getTopCardOfDeck().type,
                                    canPlayFromAnyZone: true,
                                    target: context.player.getTopCardOfDeck()
                                })
                            },
                            {
                                text: 'Discard',
                                arg: 'discard',
                                immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard({
                                    target: context.player.getTopCardOfDeck()
                                })
                            }
                        ]
                    }))

                ];
            })
        });
    }
}
