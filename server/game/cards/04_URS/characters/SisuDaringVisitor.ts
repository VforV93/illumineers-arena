import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class SisuDaringVisitor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '123_URS',
            internalName: 'sisu_daring visitor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[BRING ON THE HEAT!] When you play this character, banish chosen opposing character with 1<STRENGTH> or less.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.getStrength() <= 1,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
