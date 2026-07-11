import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { KeywordName, Subtype } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Imminent Threat\ Your Floodborn characters gain <Rush>. (They can challenge the turn they're played.)
// flavor_text: A deep rumble echoed through the forest as the vine ripped the castle from its foundation.

export default class BeastSCastleOverrunByTheVine extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '141_ATV',
            internalName: 'beast\'s castle_overrun by the vine',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[Imminent Threat] Your Floodborn characters gain Rush.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasSomeSubtype(Subtype.Floodborn),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Rush),
        });
    }
}
