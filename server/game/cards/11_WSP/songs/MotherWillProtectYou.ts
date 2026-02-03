import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { AbilityRestriction, CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class MotherWillProtectYou extends SongCard {
    protected override getImplementationId () {
        return {
            id: '30_WSP',
            internalName: 'mother will protect you',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Chosen character can\'t be challenged until the start of your next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.BeAttacked })
                })
            }
        });
    }
}
