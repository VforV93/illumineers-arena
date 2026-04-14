import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Rush> (This character can challenge the turn they're played.) \Record Time\ This character can quest the turn he's played.
// flavor_text: "Whoa! A hidden place inside the mountain!"

export default class DashParrLavaRunner extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '61_WIL',
            internalName: 'dash parr_lava runner',
        };
    }
}
