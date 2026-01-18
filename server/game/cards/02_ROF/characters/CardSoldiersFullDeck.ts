import { CharacterCard } from '../../../core/card/CharacterCard';


export default class CardSoldiersFullDeck extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '105_ROF',
            internalName: 'card soldiers_full deck',
        };
    }
}
