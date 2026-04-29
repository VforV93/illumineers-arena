import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 4 or more can to play this song for free.) Look at the top 2 cards of your deck. Put one into your hand and the other into your inkwell facedown and exerted.

export default class HowFarILlGo extends SongCard {
    protected override getImplementationId () {
        return {
            id: '161_INK',
            internalName: 'how far i\'ll go',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Look at the top 2 cards of your deck. Put one into your hand and the other into your inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                searchCount: 2,
                selectCount: 1,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                remainingCardsImmediateEffect: AbilityHelper.immediateEffects.inkCard(),
            }),
        });
    }
}
