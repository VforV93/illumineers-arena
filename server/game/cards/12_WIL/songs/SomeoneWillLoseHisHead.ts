import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 3 or more can {E} to sing this song for free.) Each opposing character gets -2 {S} this turn.

export default class SomeoneWillLoseHisHead extends SongCard {
    protected override getImplementationId () {
        return {
            id: '162_WIL',
            internalName: 'someone will lose his head',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Each opposing character gets -2 <STRENGTH> this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.player.opponent.getPlayCharacters(),
                effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
            })),
        });
    }
}
