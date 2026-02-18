import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SPITTING FIRE! When you play this character, you may banish chosen item.
export default class FredMajorScienceEnthusiast extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '92_JAF',
            internalName: 'fred_major science enthusiast',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SPITTING FIRE!] When you play this character, you may banish chosen item.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Item,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Item,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}

