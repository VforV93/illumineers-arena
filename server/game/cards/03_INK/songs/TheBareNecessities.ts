import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { RelativePlayer } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 2 or more can to play this song for free.) Chosen opponent reveals their hand and discards a non-character card of your choice.
// flavor_text: Forget about your worries and your strife....

export default class TheBareNecessities extends SongCard {
    protected override getImplementationId () {
        return {
            id: '28_INK',
            internalName: 'the bare necessities',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Chosen opponent reveals their hand and discards a non-character card of your choice.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.reveal({
                    target: context.player.opponent.hand,
                    useDisplayPrompt: true,
                    promptedPlayer: RelativePlayer.Self,
                    activePromptTitle: 'Opponent\'s hand',
                }),
                AbilityHelper.immediateEffects.lookAtAndSelectCard((ctx) => ({
                    target: ctx.player.opponent.hand,
                    canChooseFewer: false,
                    cardCondition: (card) => !card.isCharacter(),
                    immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
                })),
            ]),
        });
    }
}
