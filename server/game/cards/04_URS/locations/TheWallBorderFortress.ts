import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { AbilityRestriction } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: PROTECT THE REALM While you have an exerted character here, your other locations can't be challenged.

export default class TheWallBorderFortress extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '203_URS',
            internalName: 'the wall_border fortress',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[PROTECT THE REALM] While you have an exerted character here, your other locations can\'t be challenged.',
            condition: (context) =>
                context.source.charactersIn.some((c) => c.isCharacter() && c.exerted),
            matchTarget: (card, context) =>
                card.isLocation() &&
                card !== context.source &&
                card.controller === context.source.controller,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.BeAttacked,
            }),
        });
    }
}
