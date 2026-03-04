// rules_text: Chosen character gains Challenger +3 and "When this character is banished in a challenge, return this card to your hand" this turn. (They get +3 while challenging.)

import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityType, CardType, EventName, KeywordName, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

export default class MagicalAid extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '63_SSK',
            internalName: 'magical aid',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen character gains Challenger +3 and "When this character is banished in a challenge, return this card to your hand" this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 3 })
                    }),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.gainAbility({
                            title: 'When this character is banished in a challenge, return this card to your hand.',
                            type: AbilityType.Triggered,
                            when: {
                                [EventName.OnCardBanished]: (event, context) =>
                                    event.card === context.source &&
                                    event.isDefeatedByAttacker
                            },
                            immediateEffect: AbilityHelper.immediateEffects.returnToHand()
                        })
                    })
                ])
            }
        });
    }
}
