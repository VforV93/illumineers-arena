import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 7 or more can to sing this song for free.) Banish all characters.
// flavor_text: Our teeth and ambitions are bared!

export default class BePrepared extends SongCard {
    protected override getImplementationId () {
        return {
            id: '128_TFC',
            internalName: 'be prepared',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Banish all characters.',
            immediateEffect: AbilityHelper.immediateEffects.defeat((context) => ({
                target: [
                    ...context.player.getPlayCharacters(),
                    ...context.player.opponent.getPlayCharacters(),
                ],
            })),
        });
    }
}
