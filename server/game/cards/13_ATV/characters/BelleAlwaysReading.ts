import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Dreaming of More\ You pay 1 {I} less to shift a character on top of this character.
// flavor_text: “I just finished the most wonderful story about a beanstalk and an ogre . . ."

export default class BelleAlwaysReading extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '148_ATV',
            internalName: 'belle_always reading',
        };
    }
}
