import { CharacterCard } from '../../../core/card/CharacterCard';


export default class MulanArmoredFighter extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '189_URS',
            internalName: 'mulan_armored fighter',
        };
    }
}
