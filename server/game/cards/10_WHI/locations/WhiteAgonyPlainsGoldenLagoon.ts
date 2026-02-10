import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import type { ILocationCard } from '../../../core/card/propertyMixins/LocationProperties';


export default class WhiteAgonyPlainsGoldenLagoon extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '102_WHI',
            internalName: 'white agony plains_golden lagoon',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[PURE LIQUID GOLD] This location gets +1 <LORE> for each character here.',
            condition: (context) => (context.source as ILocationCard).numberOfCharactersIn() > 0,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((card, context) => ({
                strength: 0,
                willpower: 0,
                lore: (context.source as ILocationCard).numberOfCharactersIn(),
                moveCost: 0,
                singerValue: 0
            }))
        });
    }
}
