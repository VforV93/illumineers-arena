import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Rush> (This character can challenge the turn they're played.)
// flavor_text: "Believing that he alone should be the sole heir, a seed of selfishness grew in him like a poison." —The Witch

export default class MorDuWickedWithPride extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '35_WIL',
            internalName: 'mor\'du_wicked with pride',
        };
    }
}
