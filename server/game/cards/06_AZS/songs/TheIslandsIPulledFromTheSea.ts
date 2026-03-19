import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TheIslandsIPulledFromTheSea extends SongCard {
    protected override getImplementationId() {
        return {
            id: '130_AZS',
            internalName: 'the islands i pulled from the sea',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Search your deck for a location card, reveal that card to all players, and put it into your hand. Then, shuffle your deck.',
            immediateEffect: AbilityHelper.immediateEffects.entireDeckSearch({
                cardCondition: (card) => card.isLocation(),
                revealSelected: true,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                shuffleWhenDone: true,
            }),
        });
    }
}
