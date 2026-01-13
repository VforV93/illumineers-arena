import { CharacterCard } from '../../../core/card/CharacterCard';


export default class MarkowskiSpaceTrooper extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '113_AZS',
            internalName: 'markowski_space trooper',
        };
    }
}
