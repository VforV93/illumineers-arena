import { CharacterCard } from '../../../core/card/CharacterCard';


export default class TheTroubadourMusicalNarrator extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '11_ARI',
            internalName: 'the troubadour_musical narrator',
        };
    }
}
