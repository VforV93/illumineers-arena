import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Shift> 3 {I} (You may pay 3 {I} to play this on top of one of your characters named Winnie the Pooh or Piglet.) \Magical Mix\ This character gets +1 {L} for each different ink type of characters you have in play.

export default class WinnieThePoohPigletHunnyMages extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '62_ATV',
            internalName: 'winnie the pooh & piglet_hunny mages',
        };
    }
}
