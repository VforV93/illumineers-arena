import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 3 or more can {E} to sing this song for free.) You and another chosen player each draw 2 cards.

export default class IfIDidnTHaveYou extends SongCard {
    protected override getImplementationId () {
        return {
            id: '32_ATV',
            internalName: 'if i didn\'t have you',
        };
    }

    public override setupCardAbilities (registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'You and another chosen player each draw 2 cards.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.draw({ amount: 2 }),
                AbilityHelper.immediateEffects.draw({ amount: 2, target: context.player.opponent }),
            ]),
        });
    }
}
