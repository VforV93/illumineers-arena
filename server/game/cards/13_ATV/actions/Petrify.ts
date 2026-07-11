import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Exert chosen opposing character.
// flavor_text: "What's making that awful noise? It sounds like it's coming our way." —Shanzay, an Illumineer

export default class Petrify extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '66_ATV',
            internalName: 'petrify',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Exert chosen opposing character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            },
        });
    }
}
