import { CharacterCard } from '../../../core/card/CharacterCard';

// rules_text: <Rush> \Record Time\ This character can quest the turn he's played.
// TODO: \Record Time\ requires engine change — bypasses freshInk check for questing (similar to Rush for challenges).
export default class DashParrLavaRunner extends CharacterCard {
    protected override getImplementationId () {
        return { id: '61_WIL', internalName: 'dash parr_lava runner' };
    }
}
