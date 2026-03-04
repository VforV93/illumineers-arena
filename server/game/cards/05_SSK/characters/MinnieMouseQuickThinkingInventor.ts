// rules_text: CAKE CATAPULT When you play this character, chosen character gets -2 <STRENGTH> this turn.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MinnieMouseQuickThinkingInventor extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '152_SSK',
            internalName: 'minnie mouse_quick-thinking inventor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[CAKE CATAPULT] When you play this character, chosen character gets -2 <STRENGTH> this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: -2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0
                    })
                })
            }
        });
    }
}
