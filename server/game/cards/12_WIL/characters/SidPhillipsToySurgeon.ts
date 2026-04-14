import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Playtime's Over\ When you play this character, you may banish another chosen character of yours. If you do, each opponent chooses and banishes one of their characters. \Double Prizes!\ During your turn, whenever a Toy character is banished, gain 2 lore.

export default class SidPhillipsToySurgeon extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '126_WIL',
            internalName: 'sid phillips_toy surgeon',
        };
    }
}
