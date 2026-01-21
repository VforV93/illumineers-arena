import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class UnderTheSea extends SongCard {
    protected override getImplementationId () {
        return {
            id: '95_URS',
            internalName: 'under the sea',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Put all opposing characters with 2<STRENGTH> or less on the bottom of their players\' decks in any order.',
            immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck((context) => ({
                target: context.player.opponent.getPlayCharacters({ condition: (card) => card.getStrength() <= 2 })
            }))
        });
    }
}


