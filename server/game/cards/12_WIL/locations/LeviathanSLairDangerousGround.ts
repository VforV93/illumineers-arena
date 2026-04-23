import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Lost to the Dunes\ When this location is banished, each opponent chooses and banishes one of their characters.
// flavor_text: Enter the lair of the leviathan.

export default class LeviathanSLairDangerousGround extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '136_WIL',
            internalName: 'leviathan\'s lair_dangerous ground',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenDefeatedAbility({
            title: '[Lost to the Dunes] When this location is banished, each opponent chooses and banishes one of their characters.',
            targetResolver: {
                controller: RelativePlayer.Opponent,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                choosingPlayer: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}
