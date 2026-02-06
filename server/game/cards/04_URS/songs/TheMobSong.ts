import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, TargetMode, WildcardZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TheMobSong extends SongCard {
    protected override getImplementationId() {
        return {
            id: '198_URS',
            internalName: 'the mob song',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Deal 3 damage to up to 3 chosen characters and/or locations.',
            targetResolver: {
                mode: TargetMode.UpTo,
                numCards: 3,
                canChooseNoCards: true,
                cardTypeFilter: [CardType.Character, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 3 }),
            },
        });
    }
}
