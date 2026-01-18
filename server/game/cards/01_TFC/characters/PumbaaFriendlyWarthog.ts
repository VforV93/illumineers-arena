import { CharacterCard } from '../../../core/card/CharacterCard';


export default class PumbaaFriendlyWarthog extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '17_TFC',
            internalName: 'pumbaa_friendly warthog',
        };
    }
}
