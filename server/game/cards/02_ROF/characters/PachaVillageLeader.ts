import { CharacterCard } from '../../../core/card/CharacterCard';


export default class PachaVillageLeader extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '190_ROF',
            internalName: 'pacha_village leader',
        };
    }
}
