import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { Subtype } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Embracing Change\ Your Floodborn characters get +2 {W}.

export default class RapunzelSTowerTakenByTheVine extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '37_ATV',
            internalName: 'rapunzel\'s tower_taken by the vine',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[Embracing Change] Your Floodborn characters get +2 <WILLPOWER>.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasSomeSubtype(Subtype.Floodborn),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 2, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
