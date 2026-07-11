import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { Subtype } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Deep Wisdom\ Your Floodborn characters get +1 {L}.
// flavor_text: The tendrils wrapped around each stone, searching for more ink.

export default class RingOfStonesTakenByTheVine extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '73_ATV',
            internalName: 'ring of stones_taken by the vine',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[Deep Wisdom] Your Floodborn characters get +1 <LORE>.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasSomeSubtype(Subtype.Floodborn),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
        });
    }
}
