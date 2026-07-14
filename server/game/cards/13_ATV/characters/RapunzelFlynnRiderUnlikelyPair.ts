import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Shift> 3 {I} (You may pay 3 {I} to play this on top of one of your characters named Rapunzel or Flynn Rider.) \Clever Swap\ Whenever this character quests, you may draw a card, then choose and discard a card. \Fresh Start\ During your turn, whenever you discard a character card, you may play that character from your discard. (You pay all costs.)

export default class RapunzelFlynnRiderUnlikelyPair extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '100_ATV',
            internalName: 'rapunzel & flynn rider_unlikely pair',
        };
    }
}
