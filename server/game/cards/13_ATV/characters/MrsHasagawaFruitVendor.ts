import { CharacterCard } from '../../../core/card/CharacterCard';


export default class MrsHasagawaFruitVendor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '150_ATV',
            internalName: 'mrs. hasagawa_fruit vendor',
        };
    }
}
