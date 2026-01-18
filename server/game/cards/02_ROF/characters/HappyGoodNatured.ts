import { CharacterCard } from '../../../core/card/CharacterCard';


export default class HappyGoodNatured extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '11_ROF',
            internalName: 'happy_good-natured',
        };
    }
}
