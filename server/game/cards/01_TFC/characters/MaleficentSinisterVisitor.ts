import { CharacterCard } from '../../../core/card/CharacterCard';


export default class MaleficentSinisterVisitor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '150_TFC',
            internalName: 'maleficent_sinister visitor',
        };
    }
}
