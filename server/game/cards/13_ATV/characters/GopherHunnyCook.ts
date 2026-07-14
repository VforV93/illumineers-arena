import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Down the Hole\ This character may enter play exerted. \Fortifying Meal\ During an opponent's turn, while this character is exerted, your other Hunny characters gain <Resist> +1. (Damage dealt to them is reduced by 1.)

export default class GopherHunnyCook extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '78_ATV',
            internalName: 'gopher_hunny cook',
        };
    }
}
