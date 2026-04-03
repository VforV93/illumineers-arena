import { LocationCard } from '../../../core/card/LocationCard';
import { EffectName, WildcardRelativePlayer } from '../../../core/Constants';
import { OngoingEffectBuilder } from '../../../core/ongoingEffect/OngoingEffectBuilder';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class MerlinsCottageTheWizardsHome extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '170_SSK',
            internalName: 'merlin\'s cottage_the wizard\'s home',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[KNOWLEDGE IS POWER] Each player plays with the top card of their deck face up.',
            targetController: WildcardRelativePlayer.Any,
            ongoingEffect: OngoingEffectBuilder.player.static(EffectName.ShowTopCard, WildcardRelativePlayer.Any),
        });
    }
}
