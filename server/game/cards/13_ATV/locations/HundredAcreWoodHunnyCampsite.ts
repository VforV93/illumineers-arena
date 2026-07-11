import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { Subtype } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Home Away from Home\ Characters get +1 {W} while here. \Hunny Quest\ Hunny characters get +1 {L} while here.

export default class HundredAcreWoodHunnyCampsite extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '175_ATV',
            internalName: 'hundred acre wood_hunny campsite',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[Home Away from Home] Characters get +1 <WILLPOWER> while here.',
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 1, lore: 0, moveCost: 0, singerValue: 0 }),
        });

        registrar.addConstantAbility({
            title: '[Hunny Quest] Hunny characters get +1 <LORE> while here.',
            matchTarget: (card, context) => card.isCharacter() && card.isInLocation(context.source) && card.hasSomeSubtype(Subtype.Hunny),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
        });
    }
}
