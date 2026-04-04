import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: AURA OF AUTHORITY Whenever this character quests, chosen opposing character can't challenge and must quest during their next turn if able.
export default class CobraBubblesDedicatedOfficial extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '14_WSP',
            internalName: 'cobra bubbles_dedicated official',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[AURA OF AUTHORITY] Whenever this character quests, chosen opposing character can\'t challenge and must quest during their next turn if able.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect({
                    title: 'Chosen opposing character can\'t challenge and must quest during their next turn.',
                    when: {
                        onBeginRound: (_event, effectContext) =>
                            effectContext.game.actionPhaseActivePlayer === effectContext.ongoingEffect.target[0].owner
                    },
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: [
                            AbilityHelper.ongoingEffects.cardCannot({
                                cannot: AbilityRestriction.Attack
                            }),
                            AbilityHelper.ongoingEffects.mustQuest()
                        ]
                    })
                })
            }
        });
    }
}
