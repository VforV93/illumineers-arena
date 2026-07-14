import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Find a Friend\ When you play this character and whenever he quests, each player reveals the top card of their deck. If it's a character card, they may put it into their hand. Otherwise, put it on the bottom of their deck.

export default class MikeWazowskiHeroicClimber extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '18_ATV',
            internalName: 'mike wazowski_heroic climber',
        };
    }
}
