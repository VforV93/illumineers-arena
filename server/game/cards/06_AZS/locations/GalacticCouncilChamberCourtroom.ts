import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { AbilityRestriction, Subtype } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class GalacticCouncilChamberCourtroom extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '204_AZS',
            internalName: 'galactic council chamber_courtroom',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[FEDERATION DECREE] While you have an Alien or Robot character here, this location can\'t be challenged.',
            condition: (context) =>
                context.source.charactersIn.some(
                    (card) => card.isCharacter() && (card.hasSomeSubtype(Subtype.Alien) || card.hasSomeSubtype(Subtype.Robot))
                ),
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.BeAttacked }),
        });
    }
}
