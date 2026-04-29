import { CharacterCard } from '../../../core/card/CharacterCard';

// TODO: novel - requires damage redirection replacement effect
// rules_text: SHIELD ANOTHER Whenever one of your other characters would be dealt damage, put that many damage counters on this character instead.
// flavor_text: You'll have to go through me first.

export default class BeastSelflessProtector extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '172_ROF',
            internalName: 'beast_selfless protector',
        };
    }
}
