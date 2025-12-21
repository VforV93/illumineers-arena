import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';

export default class UnderTheSea extends SongCard {
    protected override getImplementationId () {
        return {
            id: '95_URS',
            internalName: 'under the sea',
        };
    }

    public override setupCardAbilities () {
        this.setActionAbility({
            title: 'Put all opposing characters with 2<STRENGTH> or less on the bottom of their players\' decks in any order.',
            immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck((context) => ({
                target: context.player.opponent.filterCardsInPlay((card) => card.isCharacter() && card.getStrength() <= 2)
            }))
        });
    }
}


