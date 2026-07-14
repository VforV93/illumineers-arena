import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Potato Shift> 5 {I} (You may pay 5 {I} to play this on top of one of your items named Potato.)
// flavor_text: “She's alive! Alive, I tell you!” —Dr. Bushroot

export default class PoseyVampirePotato extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '91_ATV',
            internalName: 'posey_vampire potato',
        };
    }
}
