import { CharacterCard } from '../../../core/card/CharacterCard';


export default class TongSurvivor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '126_URS',
            internalName: 'tong_survivor',
        };
    }
}
