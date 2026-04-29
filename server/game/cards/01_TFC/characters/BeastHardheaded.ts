import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: BREAK When you play this character, you may banish chosen item.
// flavor_text: She'll never see me as anything. . . but a monster.

export default class BeastHardheaded extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '172_TFC',
            internalName: 'beast_hardheaded',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[BREAK] When you play this character, you may banish chosen item.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Item,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
