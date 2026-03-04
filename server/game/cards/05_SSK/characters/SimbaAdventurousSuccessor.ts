// rules_text: I LAUGH IN THE FACE OF DANGER When you play this character, chosen character gets +2 <STRENGTH> this turn.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class SimbaAdventurousSuccessor extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '125_SSK',
            internalName: 'simba_adventurous successor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[I LAUGH IN THE FACE OF DANGER] When you play this character, chosen character gets +2 <STRENGTH> this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0
                    })
                })
            }
        });
    }
}
