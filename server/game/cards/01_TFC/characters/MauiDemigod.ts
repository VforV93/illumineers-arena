import { CharacterCard } from '../../../core/card/CharacterCard';


export default class MauiDemigod extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '185_TFC',
            internalName: 'maui_demigod',
        };
    }
}
