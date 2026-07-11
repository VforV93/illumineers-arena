import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 3 or more can {E} to sing this song for free.) Put chosen item or location into its player's inkwell facedown and exerted.

export default class WeVeGotALotToDo extends SongCard {
    protected override getImplementationId () {
        return {
            id: '168_ATV',
            internalName: 'we\'ve got a lot to do!',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Put chosen item or location into its player\'s inkwell facedown and exerted.',
            targetResolver: {
                cardTypeFilter: [CardType.Item, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.inkCard(),
            },
        });
    }
}
