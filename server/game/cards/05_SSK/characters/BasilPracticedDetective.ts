import { CharacterCard } from '../../../core/card/CharacterCard';

export default class BasilPracticedDetective extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '153_SSK',
            internalName: 'basil_practiced detective',
        };
    }
}