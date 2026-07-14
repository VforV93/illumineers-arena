import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Mummy's Back\ During your turn, when you discard this card, you may play this character from your discard. (You pay all costs.)
// flavor_text: "Well, I'm glad <somebody> let me up!"

export default class MotherGothelEvilAsEver extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '93_ATV',
            internalName: 'mother gothel_evil as ever',
        };
    }
}
