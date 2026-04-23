import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Challenger> +2 (While challenging, this character gets +2 {S}.)
// flavor_text: She had a lot to learn about being a bear, but protecting her family came naturally.

export default class ElinorBespelledQueen extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '51_WIL',
            internalName: 'elinor_bespelled queen',
        };
    }
}
