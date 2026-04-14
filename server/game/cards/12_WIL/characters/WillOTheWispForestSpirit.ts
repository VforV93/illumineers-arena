import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Come On Out\ When this character is banished in a challenge, you may return this card to your hand.
// flavor_text: They always come back when you need them.

export default class WillOTheWispForestSpirit extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '47_WIL',
            internalName: 'will o\' the wisp_forest spirit',
        };
    }
}
