import { CharacterCard } from '../../../core/card/CharacterCard';


export default class MerlinSelfAppointedMentor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '153_TFC',
            internalName: 'merlin_self-appointed mentor',
        };
    }
}
