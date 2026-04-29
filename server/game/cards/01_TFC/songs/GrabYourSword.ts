import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { DamageCounterType } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 5 or more can to sing this song for free.) Deal 2 damage to each opposing character.
// flavor_text: We don't like What we don't understand In fact, it scares us

export default class GrabYourSword extends SongCard {
    protected override getImplementationId () {
        return {
            id: '198_TFC',
            internalName: 'grab your sword',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Deal 2 damage to each opposing character.',
            immediateEffect: AbilityHelper.immediateEffects.damageCounter((context) => ({
                type: DamageCounterType.Add,
                amount: 2,
                target: context.player.opponent.getPlayCharacters(),
            })),
        });
    }
}
