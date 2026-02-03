import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MinnieMouseStoryteller extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '31_ARI',
            internalName: 'minnie mouse_storyteller'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[GATHER AROUND] Whenever you play a character, this character gets +1<LORE> this turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller && event.card.isCharacter()
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 0,
                    willpower: 0,
                    lore: 1,
                    moveCost: 0,
                    singerValue: 0
                })
            }))
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[JUST ONE MORE] Whenever this character quests, chosen opposing character loses <STRENGTH> equal to this character\'s <LORE> until the start of your next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn(
                    (context) => ({
                        targetPlayer: context.source.owner,
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: -context.source.getQuestValue(),
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0
                        })
                    })
                )
            }
        });
    }
}
