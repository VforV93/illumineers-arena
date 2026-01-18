import { CharacterCard } from '../../../core/card/CharacterCard';


export default class FeliciaAlwaysHungry extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '107_ROF',
            internalName: 'felicia_always hungry',
        };
    }
}
