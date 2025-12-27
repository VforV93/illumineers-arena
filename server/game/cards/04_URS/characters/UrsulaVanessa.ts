import { CharacterCard } from '../../../core/card/CharacterCard';

export default class UrsulaVanessa extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '25_URS',
            internalName: 'ursula_vanessa'
        };
    }
}