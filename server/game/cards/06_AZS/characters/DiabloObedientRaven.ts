import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

export default class DiabloObedientRaven extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '49_AZS',
            internalName: 'diablo_obedient raven'
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addWhenDefeatedAbility({
            title: '[FLY, MY PET!] When this character is banished, you may draw a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}
