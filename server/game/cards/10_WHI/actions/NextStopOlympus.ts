import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityRestriction, AbilityType, CardType, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class NextStopOlympus extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '129_WHI',
            internalName: 'next stop, olympus',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.addDecreaseCostAbility({
            title: 'If you have a character with 5 or more in play, you pay 2 less to play this action.',
            condition: (context) => context.player.hasSomePlayCharacter({
                condition: (card) => card.isCharacter() && card.getStrength() >= 5
            }),
            amount: 2
        });

        registrar.setActionAbility({
            title: 'Ready chosen character. They can\'t quest for the rest of this turn. The next time they challenge another character this turn, gain 1 lore.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                    AbilityHelper.immediateEffects.ready(),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.cardCannot({
                            cannot: AbilityRestriction.Quest
                        })
                    }),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.gainAbility({
                            title: 'The next time this character challenges another character this turn, gain 1 lore.',
                            type: AbilityType.Triggered,
                            when: {
                                onAttackDeclared: (event, abilityContext) =>
                                    event.attack.attacker === abilityContext.source
                            },
                            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                                loreAmount: 1,
                                type: GainLoreType.Other
                            }),
                            limit: AbilityLimit.perRound(1)
                        })
                    })
                ])
            }
        });
    }
}

