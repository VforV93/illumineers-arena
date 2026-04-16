import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Ward> (Opponents can't choose this character except to challenge.)
// flavor_text: "'Stay in camp, Merida.' 'Be an example, Merida.' What could it hurt to go out and explore? I'll stay on the vine and they'll never even know."

export default class MeridaDefiantDaughter extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '69_WIL',
            internalName: 'merida_defiant daughter',
        };
    }
}
