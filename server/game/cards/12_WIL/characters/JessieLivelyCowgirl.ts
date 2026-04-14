import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Part of a Family\ Whenever this character quests, if you have 2 or more other Toy characters in play, you may draw a card. \Yodel-ay-hee-hoo!\ Whenever you pay 2 {I} or less to play a card, chosen opposing character gets -1 {S} until the start of your next turn.

export default class JessieLivelyCowgirl extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '20_WIL',
            internalName: 'jessie_lively cowgirl',
        };
    }
}
