import { CharacterCard } from '../../../core/card/CharacterCard';


// flavor_text: "Starin' over the jungle from this huge vine I think back to when I was laughin' and feelin' fine My friends were all around to welcome me back home But now I'm lost in Lorcana and oh so alone"

export default class WoodyWaitingForAFriend extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '3_WIL',
            internalName: 'woody_waiting for a friend',
        };
    }
}
