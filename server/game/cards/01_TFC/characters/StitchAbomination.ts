import { CharacterCard } from '../../../core/card/CharacterCard';


export default class StitchAbomination extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '125_TFC',
            internalName: 'stitch_abomination',
        };
    }
}
