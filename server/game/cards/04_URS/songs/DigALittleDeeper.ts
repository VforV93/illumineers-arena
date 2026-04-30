import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { TargetMode } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Sing Together 8 (Any number of your or your teammates' characters with total cost 8 or more may to sing this song for free.) Look at the top 7 cards of your deck. Put 2 into your hand and the rest on the bottom of your deck in any order.

export default class DigALittleDeeper extends SongCard {
    protected override getImplementationId () {
        return {
            id: '162_URS',
            internalName: 'dig a little deeper',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Look at the top 7 cards of your deck. Put 2 into your hand and the rest on the bottom of your deck in any order.',
            immediateEffect: AbilityHelper.immediateEffects.deckSearch(
                {
                    targetMode: TargetMode.UpTo,
                    canChooseFewer: false,
                    revealSelected: false,
                    selectCount: 2,
                    searchCount: 7,
                    selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                    orderRemainingCards: true,
                }
            )
        });
    }
}