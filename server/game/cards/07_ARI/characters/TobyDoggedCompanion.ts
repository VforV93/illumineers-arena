import { CharacterCard } from '../../../core/card/CharacterCard';


export default class TobyDoggedCompanion extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '131_ARI',
            internalName: 'toby_dogged companion',
        };
    }
}
