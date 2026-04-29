import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Chosen opposing character can't challenge during their next turn. Draw a card.
// flavor_text: Okay, so the ghostly glimmers were first seen <here>, and the trail of torn lorebook pages started in <this> part of the Illuminary... —Judy Hopps

export default class PuttingItAllTogether extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '196_WHI',
            internalName: 'putting it all together',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen opposing character can\'t challenge during their next turn. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Chosen opposing character can\'t challenge']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Chosen opposing character can\'t challenge during their next turn.',
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Opponent,
                        zoneFilter: ZoneName.Character,
                        immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect({
                            title: 'Chosen opposing character can\'t challenge during their next turn.',
                            when: {
                                onBeginRound: (_event, effectContext) =>
                                    effectContext.game.actionPhaseActivePlayer === effectContext.ongoingEffect.target[0].owner
                            },
                            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                                effect: AbilityHelper.ongoingEffects.cardCannot({
                                    cannot: AbilityRestriction.Attack
                                })
                            })
                        })
                    }),
                }),
            }),
        });
    }
}

// targetResolver:
