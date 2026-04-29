import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { KeywordName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Your characters with Evasive get +1.
// flavor_text: Like so much other lore, Peter Pan's dagger was safe in the Great Illuminary until the flood.

export default class PeterPanSDagger extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '135_ROF',
            internalName: 'peter pan\'s dagger',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: 'Your characters with Evasive get +1.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasSomeKeyword(KeywordName.Evasive),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
