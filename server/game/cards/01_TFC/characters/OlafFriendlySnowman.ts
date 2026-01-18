import { CharacterCard } from '../../../core/card/CharacterCard';


export default class OlafFriendlySnowman extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '52_TFC',
            internalName: 'olaf_friendly snowman',
        };
    }
}
