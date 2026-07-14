import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Temporary Shift> 3 {I} (You may pay 3 {I} to play this on top of one of your characters named Meilin Lee. At the end of your turn, remove all damage from this character and return only this card to your hand.) \Karaoke Queen\ Once during your turn, whenever this character sings a song, gain 3 lore.

export default class MeilinLeePopularRedPanda extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '125_ATV',
            internalName: 'meilin lee_popular red panda',
        };
    }
}
