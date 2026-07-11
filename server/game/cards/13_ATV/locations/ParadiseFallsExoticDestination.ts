import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import type { ILocationCard } from '../../../core/card/propertyMixins/LocationProperties';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Quite a Sight\ While you have a character here, this location gets +3 {L}.
// flavor_text: A land lost in time.

export default class ParadiseFallsExoticDestination extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '108_ATV',
            internalName: 'paradise falls_exotic destination',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[Quite a Sight] While you have a character here, this location gets +3 <LORE>.',
            condition: (context) => (context.source as unknown as ILocationCard).charactersIn.length >= 1,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 3, moveCost: 0, singerValue: 0 }),
        });
    }
}
