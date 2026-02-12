import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class CandyDrift extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '39_JAF',
            internalName: 'candy drift',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Draw a card. Chosen character of yours gets +5 <STRENGTH> this turn. At the end of your turn, banish them.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw(),
                AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                        AbilityHelper.immediateEffects.forThisTurnCardEffect({
                            effect: AbilityHelper.ongoingEffects.modifyStats({
                                strength: 5,
                                willpower: 0,
                                lore: 0,
                                moveCost: 0,
                                singerValue: 0
                            })
                        }),
                        AbilityHelper.immediateEffects.delayedCardEffect(() => ({
                            title: 'At the end of your turn, banish them.',
                            when: {
                                onRoundEnded: (_event, effectContext) =>
                                    effectContext.game.actionPhaseActivePlayer === effectContext.source.owner
                            },
                            immediateEffect: AbilityHelper.immediateEffects.defeat((ctx) => ({
                                target: ctx.ongoingEffect?.target
                            }))
                        }))
                    ])
                })
            ])
        });
    }
}
