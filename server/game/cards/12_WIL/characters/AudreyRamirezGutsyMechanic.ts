import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Rush> (This character can challenge the turn they're played.)
// flavor_text: "I love a machine that gets me in the action even faster!"

export default class AudreyRamirezGutsyMechanic extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '107_WIL',
            internalName: 'audrey ramirez_gutsy mechanic',
        };
    }
}
