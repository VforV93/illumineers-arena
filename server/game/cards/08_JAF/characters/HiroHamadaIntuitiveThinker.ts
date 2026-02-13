import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LOOK FOR A NEW ANGLE — Ready chosen Floodborn character.

export default class HiroHamadaIntuitiveThinker extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '106_JAF',
            internalName: 'hiro hamada_intuitive thinker',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[LOOK FOR A NEW ANGLE] — Ready chosen Floodborn character.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Floodborn),
                immediateEffect: AbilityHelper.immediateEffects.ready()
            }
        });
    }
}
