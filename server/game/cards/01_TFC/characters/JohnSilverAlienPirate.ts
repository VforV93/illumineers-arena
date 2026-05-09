import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class JohnSilverAlienPirate extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '82_TFC',
            internalName: 'john silver_alien pirate'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[PICK YOUR FIGHTS]',
            text: 'When you play this character and whenever he quests, chosen opposing character gains Reckless during their next turn.'
        });

        registrar.addWhenPlayedAbility({
            title: '[PICK YOUR FIGHTS] When you play this character, chosen opposing character gains Reckless during their next turn.',
            hideFromPanel: true,
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect((context) => ({
                    title: 'Chosen opposing character gains Reckless during their next turn.',
                    when: {
                        onBeginRound: (event, context) => {
                            return context.game.actionPhaseActivePlayer === context.ongoingEffect.target[0].owner;
                        }
                    },
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless })
                    })
                }))
            }
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[PICK YOUR FIGHTS] Whenever this character quests, chosen opposing character gains Reckless during their next turn.',
            hideFromPanel: true,
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect((context) => ({
                    title: 'Chosen opposing character gains Reckless during their next turn.',
                    when: {
                        onBeginRound: (event, context) => {
                            return context.game.actionPhaseActivePlayer === context.ongoingEffect.target[0].owner;
                        }
                    },
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless })
                    })
                }))
            }
        });
    }
}
