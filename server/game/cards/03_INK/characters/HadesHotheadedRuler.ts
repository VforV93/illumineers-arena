import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: CALL THE TITANS — Ready your Titan characters.
// flavor_text: Brothers! Titans! Look at you in your squalid prison. Who put you down there?

export default class HadesHotheadedRuler extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '174_INK',
            internalName: 'hades_hotheaded ruler',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[CALL THE TITANS] — Ready your Titan characters.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            immediateEffect: AbilityHelper.immediateEffects.ready((context) => ({
                target: context.source.controller.getPlayCharacters({
                    condition: (card) => card.hasSomeSubtype(Subtype.Titian),
                }),
            })),
        });
    }
}
