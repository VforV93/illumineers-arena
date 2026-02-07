import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ScarVengefulLion extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '93_SSK',
            internalName: 'scar_vengeful lion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LIFE\'S NOT FAIR, IS IT?] Whenever one of your characters challenges a damaged character, you may draw a card.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker.owner === context.source.owner &&
                    event.attack.getAllTargets()?.some((target) => target.isCharacter() && target.damage > 0),
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw(),
        });
    }
}
