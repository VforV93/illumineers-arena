import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I SUMMON THEE <EXERT> — Draw a card.
export default class TheQueenWickedAndVain extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '56_TFC',
            internalName: 'the queen_wicked and vain',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[I SUMMON THEE] <EXERT> — Draw a card.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({
                target: context.player,
                amount: 1,
            })),
        });
    }
}
