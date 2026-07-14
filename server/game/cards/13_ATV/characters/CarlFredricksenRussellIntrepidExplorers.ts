import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Shift> 4 {I} (You may pay 4 {I} to play this on top of one of your characters named Carl Fredricksen or Russell.) \Outdoor Skills\ While this character is at a location, all characters at that location get +1 {L} and gain <Evasive>. (Only characters with Evasive can challenge them.)

export default class CarlFredricksenRussellIntrepidExplorers extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '98_ATV',
            internalName: 'carl fredricksen & russell_intrepid explorers',
        };
    }
}
