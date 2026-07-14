import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Duo Shift> 0 {I} (You may pay 0 {I} to play this on top of two of your characters, one named Mickey Mouse and one named Minnie Mouse.) \Thinking of You\ If this character would be banished, put them into your inkwell facedown and exerted instead.

export default class MickeyMouseMinnieMouseAdventuringDuo extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '99_ATV',
            internalName: 'mickey mouse & minnie mouse_adventuring duo',
        };
    }
}
