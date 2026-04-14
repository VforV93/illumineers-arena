import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Evasive> (Only characters with Evasive can challenge this character.) \Deflect\ When you play this character, you may move 1 damage from chosen character to chosen opposing character.

export default class VioletParrLearningNewPowers extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '48_WIL',
            internalName: 'violet parr_learning new powers',
        };
    }
}
