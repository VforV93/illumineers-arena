import { CharacterCard } from '../../../core/card/CharacterCard';


export default class BoltDependableFriend extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '18_ARI',
            internalName: 'bolt_dependable friend',
        };
    }
}
