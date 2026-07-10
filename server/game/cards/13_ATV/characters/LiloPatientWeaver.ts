import { CharacterCard } from '../../../core/card/CharacterCard';


export default class LiloPatientWeaver extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '10_ATV',
            internalName: 'lilo_patient weaver',
        };
    }
}
