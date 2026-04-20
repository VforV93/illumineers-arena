import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Evasive> (Only characters with Evasive can challenge this character.)
// flavor_text: "Look, I counted to ten before I started climbing. You all should have found better hiding spots than the top of a tree."

export default class TodNimbleFox extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '72_WIL',
            internalName: 'tod_nimble fox',
        };
    }
}
