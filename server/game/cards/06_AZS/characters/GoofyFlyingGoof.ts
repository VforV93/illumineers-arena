import { CharacterCard } from '../../../core/card/CharacterCard';


export default class GoofyFlyingGoof extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '123_AZS',
            internalName: 'goofy_flying goof',
        };
    }
}
