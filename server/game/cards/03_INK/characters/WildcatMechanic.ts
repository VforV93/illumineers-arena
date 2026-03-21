import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Evasive DISASSEMBLE — Banish chosen item.
export default class WildcatMechanic extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '92_INK',
            internalName: 'wildcat_mechanic',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[DISASSEMBLE] <EXERT> — Banish chosen item.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Item,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}
