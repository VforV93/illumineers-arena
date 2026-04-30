// rules_text: IMITATE Whenever this character quests, you may gain lore equal to the <LORE> of chosen other character of yours. Return that character to your hand.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class CamiloMadrigalFamilyCopycat extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '58_SSK',
            internalName: 'camilo madrigal_family copycat',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[IMITATE] Whenever this character quests, you may gain lore equal to the <LORE> of chosen other character of yours. Return that character to your hand.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card, context) => card !== context.source,
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                    AbilityHelper.immediateEffects.gainLore({
                        target: context.player,
                        loreAmount: context.target?.getQuestValue() ?? 0,
                        type: GainLoreType.Other,
                    }),
                    AbilityHelper.immediateEffects.returnToHand({ target: context.target }),
                ]),
            },
        });
    }
}
