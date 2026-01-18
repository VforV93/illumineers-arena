import { CharacterCard } from '../../../core/card/CharacterCard';


export default class BasilOfBakerStreet extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '139_ROF',
            internalName: 'basil_of baker street',
        };
    }
}
