import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Challenger> +2 (While challenging, this character gets +2 {S}.) \Ancestral Understanding\ When you shift a character on top of this character, gain 1 lore.

export default class GrandmaWuWiseGrandmother extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '53_ATV',
            internalName: 'grandma wu_wise grandmother',
        };
    }
}
