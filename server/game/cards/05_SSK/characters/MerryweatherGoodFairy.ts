import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MerryweatherGoodFairy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '76_SSK',
            internalName: 'merryweather_good fairy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[RAY OF HOPE] When you play this character, you may pay 1<INK_COST> to give chosen character +2<STRENGTH> this turn.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.payInkCost((context) => ({
                target: context.player,
                amount: 1
            })),
            ifYouDo: {
                title: 'Give chosen character +2<STRENGTH> this turn.',
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: 2,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0
                        })
                    })
                }
            }
        });
    }
}
