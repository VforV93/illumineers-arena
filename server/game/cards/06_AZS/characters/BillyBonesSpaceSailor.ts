import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: KEEP IT HIDDEN When this character is banished, you may banish chosen item or location.
// flavor_text: He'll be comin' soon. Can't let them find this.

export default class BillyBonesSpaceSailor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '185_AZS',
            internalName: 'billy bones_space sailor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[KEEP IT HIDDEN] When this character is banished, you may banish chosen item or location.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: [CardType.Item, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
