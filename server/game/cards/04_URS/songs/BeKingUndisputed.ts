import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class BeKingUndisputed extends SongCard {
    protected override getImplementationId () {
        return {
            id: '129_URS',
            internalName: 'be king undisputed',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Each opponent chooses and banishes one of their characters.',
            targetResolver: {
                controller: RelativePlayer.Opponent,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                choosingPlayer: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
