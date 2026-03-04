// rules_text: Ready all your characters. They can't quest for the rest of this turn.

import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class DontLetTheFrostbiteBite extends SongCard {
    protected override getImplementationId() {
        return {
            id: '129_SSK',
            internalName: 'don\'t let the frostbite bite',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Ready all your characters. They can\'t quest for the rest of this turn.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.ready({
                    target: context.player.getPlayCharacters()
                }),
                AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    target: context.player.getPlayCharacters(),
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest })
                })
            ])
        });
    }
}
