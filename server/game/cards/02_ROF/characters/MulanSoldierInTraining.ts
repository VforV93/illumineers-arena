import { CharacterCard } from '../../../core/card/CharacterCard';


export default class MulanSoldierInTraining extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '117_ROF',
            internalName: 'mulan_soldier in training',
        };
    }
}
