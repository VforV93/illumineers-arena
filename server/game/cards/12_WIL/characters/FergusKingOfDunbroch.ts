import { CharacterCard } from '../../../core/card/CharacterCard';

// rules_text: <Bodyguard> (This character may enter play exerted. An opposing character who challenges one of your characters must choose one with Bodyguard if able.)
// Bodyguard is handled by the engine via keywords[].

export default class FergusKingOfDunbroch extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '175_WIL',
            internalName: 'fergus_king of dunbroch',
        };
    }
}
