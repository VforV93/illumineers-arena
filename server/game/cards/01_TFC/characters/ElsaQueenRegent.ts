import { CharacterCard } from '../../../core/card/CharacterCard';


export default class ElsaQueenRegent extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '40_TFC',
            internalName: 'elsa_queen regent',
        };
    }
}
