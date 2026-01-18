import { CharacterCard } from '../../../core/card/CharacterCard';


export default class MulanFreeSpirit extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '15_ROF',
            internalName: 'mulan_free spirit',
        };
    }
}
