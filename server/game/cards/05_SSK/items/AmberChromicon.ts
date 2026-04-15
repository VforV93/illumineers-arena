// rules_text: AMBER LIGHT <EXERT> — Remove up to 1 damage from each of your characters.

import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class AmberChromicon extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '32_SSK',
            internalName: 'amber chromicon',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[AMBER LIGHT] <EXERT> — Remove up to 1 damage from each of your characters.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.heal((context) => {
                const charactersWithDamage = context.source.owner.getPlayCharacters({ condition: (card) => card.isCharacter() && card.damage > 0 });
                return { target: charactersWithDamage, amount: 1, isRemoving: true };
            })
        });
    }
}
