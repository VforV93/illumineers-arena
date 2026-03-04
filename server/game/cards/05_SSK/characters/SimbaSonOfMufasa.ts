// rules_text: Shift 4 FEARSOME ROAR When you play this character, you may banish chosen item or location.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class SimbaSonOfMufasa extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '192_SSK',
            internalName: 'simba_son of mufasa',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[FEARSOME ROAR] When you play this character, you may banish chosen item or location.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: [CardType.Item, CardType.Location],
                controller: WildcardRelativePlayer.Any,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
