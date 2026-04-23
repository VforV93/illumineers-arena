import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Alert> (This character can challenge as if they had Evasive.)
// flavor_text: The fifth Rule of Villainy: The best way to get revenge on your enemies? Lots of practice.

export default class SyndromeEvilInventor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '143_WIL',
            internalName: 'syndrome_evil inventor',
        };
    }
}
