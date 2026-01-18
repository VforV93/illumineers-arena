import { CharacterCard } from '../../../core/card/CharacterCard';


export default class RollyHungryPup extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '21_INK',
            internalName: 'rolly_hungry pup',
        };
    }
}
