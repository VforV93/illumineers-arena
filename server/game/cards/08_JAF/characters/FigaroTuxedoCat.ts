import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EffectName, RelativePlayer, WildcardZoneName } from '../../../core/Constants';
import { OngoingEffectBuilder } from '../../../core/ongoingEffect/OngoingEffectBuilder';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class FigaroTuxedoCat extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '133_JAF',
            internalName: 'figaro_tuxedo cat',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[PLAYFULNESS] Opposing items enter play exerted.',
            targetController: RelativePlayer.Opponent,
            targetCardTypeFilter: CardType.Item,
            targetZoneFilter: WildcardZoneName.Any,
            ongoingEffect: OngoingEffectBuilder.card.static(EffectName.EntersPlayExerted),
        });
    }
}
