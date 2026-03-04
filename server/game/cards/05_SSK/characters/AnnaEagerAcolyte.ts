// rules_text: GROWING POWERS When you play this character, each opponent chooses and exerts one of their ready characters.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class AnnaEagerAcolyte extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '56_SSK',
            internalName: 'anna_eager acolyte',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[GROWING POWERS] When you play this character, each opponent chooses and exerts one of their ready characters.',
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                controller: RelativePlayer.Opponent,
                choosingPlayer: RelativePlayer.Opponent,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && !card.exerted,
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            }),
        });
    }
}
