import { CharacterCard } from '../../../core/card/CharacterCard';


export default class MauiHeroToAll extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '114_TFC',
            internalName: 'maui_hero to all',
        };
    }
}
