import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Rush> (This character can challenge the turn they're played.)
// flavor_text: "You can't outrun your chores, young man!” —Helen Parr

export default class DashParrSuperSpeedy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '118_WIL',
            internalName: 'dash parr_super speedy',
        };
    }
}
