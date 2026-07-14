import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Evil Design\ When you play this character and whenever he quests, put the top 4 cards of your deck into your discard. You may deal 1 damage to chosen character for each item card put into your discard this way.

export default class QuackerjackLoonyToymaker extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '147_ATV',
            internalName: 'quackerjack_loony toymaker',
        };
    }
}
