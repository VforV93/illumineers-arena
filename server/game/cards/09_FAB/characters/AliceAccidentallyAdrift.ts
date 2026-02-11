import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class AliceAccidentallyAdrift extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '141_FAB',
            internalName: 'alice_accidentally adrift',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[WASHED AWAY] When you play this character, you may put chosen item into its player\'s inkwell facedown and exerted.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Item,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            }
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[MAKING WAVES] Whenever this character quests, chosen opposing character gets -2 <STRENGTH> this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: -2,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0
                    })
                })
            }
        });
    }
}
