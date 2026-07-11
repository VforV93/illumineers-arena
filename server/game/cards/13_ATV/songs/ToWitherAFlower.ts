import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 4 or more can {E} to sing this song for free.) Deal 2 damage to each opposing damaged character.

export default class ToWitherAFlower extends SongCard {
    protected override getImplementationId () {
        return {
            id: '101_ATV',
            internalName: 'to wither a flower',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Deal 2 damage to each opposing damaged character.',
            immediateEffect: AbilityHelper.immediateEffects.damage((context) => ({
                amount: 2,
                target: context.player.opponent.getPlayCharacters().filter((card) => card.damage > 0),
            })),
        });
    }
}
