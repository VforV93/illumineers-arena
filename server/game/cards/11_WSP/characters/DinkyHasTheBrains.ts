import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DinkyHasTheBrains extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '78_WSP',
            internalName: 'dinky_has the brains'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[GET HIM!] When you play this character, each opponent chooses one of their characters and deals 1 damage to them.',
            targetResolver: {
                controller: RelativePlayer.Opponent,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                choosingPlayer: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.damage({
                    amount: 1
                })
            }
        });
    }
}
