import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 4 or more can {E} to sing this song for free.) Return chosen character or item to their player's hand.
// flavor_text: . . . Where it came from or so help me

export default class PutThatThingBack extends SongCard {
    protected override getImplementationId () {
        return {
            id: '103_ATV',
            internalName: 'put that thing back',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Return chosen character or item to their player\'s hand.',
            targetResolver: {
                cardTypeFilter: [CardType.Character, CardType.Item],
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
