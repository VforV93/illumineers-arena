import { CharacterCard } from '../../../core/card/CharacterCard';


export default class MaleficentUninvited extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '151_TFC',
            internalName: 'maleficent_uninvited',
        };
    }
}
