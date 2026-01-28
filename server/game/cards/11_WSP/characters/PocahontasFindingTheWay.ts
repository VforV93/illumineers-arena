import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PocahontasFindingTheWay extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '8_WSP',
            internalName: 'pocahontas_finding the way'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[DISCOVERY AWAITS] When you play this character, chosen character gets +1 <STRENGTH> this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: 1,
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
