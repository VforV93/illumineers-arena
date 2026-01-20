import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class AliceSavvySailor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '161_AZS',
            internalName: 'alice_savvy sailor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[AHOY!] Whenever this character quests, another chosen character of yours gets +1<LORE> and gains Ward until the start of your next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card, context) => card.uuid !== context.source.uuid,
                immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                    AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: 0,
                            willpower: 0,
                            lore: 1,
                            moveCost: 0,
                            singerValue: 0
                        })
                    }),
                    AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Ward })
                    })
                ])
            }
        });
    }
}