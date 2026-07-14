import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \The Call of Adventure\ Once during your turn, you may discard a card to give this character +1 {L} and <Evasive> until the start of your next turn. (Only characters with Evasive can challenge them.)

export default class RapunzelEscapingTheTower extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '95_ATV',
            internalName: 'rapunzel_escaping the tower',
        };
    }
}
