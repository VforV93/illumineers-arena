import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Useful Gear\ Whenever you play an item, look at the top card of your deck. Put it on either the top or the bottom of your deck. \Find That Bird!\ Whenever this character quests, look at the top card of your deck. If it's a character card named Kevin, you may reveal it and put it into your hand to gain 3 lore. Otherwise, put it on either the top or the bottom of your deck.

export default class CharlesMuntzObsessiveExplorer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '162_ATV',
            internalName: 'charles muntz_obsessive explorer',
        };
    }
}
