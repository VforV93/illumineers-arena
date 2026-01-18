import { CharacterCard } from '../../../core/card/CharacterCard';


export default class SimbaScrappyCub extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '123_INK',
            internalName: 'simba_scrappy cub',
        };
    }
}
