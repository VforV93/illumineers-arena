import { CharacterCard } from '../../../core/card/CharacterCard';


export default class BalooFriendAndGuardian extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '1_WHI',
            internalName: 'baloo_friend and guardian',
        };
    }
}
