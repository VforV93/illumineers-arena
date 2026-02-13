import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class AllIsFound extends SongCard {
    protected override getImplementationId () {
        return {
            id: '178_ARI',
            internalName: 'all is found',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Put up to 2 cards from your discard into your inkwell facedown and exerted.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.UpTo,
                numCards: 2,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            }
        });
    }
}
