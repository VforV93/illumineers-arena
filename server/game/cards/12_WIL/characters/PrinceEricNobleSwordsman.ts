import { CharacterCard } from '../../../core/card/CharacterCard';


// flavor_text: Of all the items in Ariel's trove, something about this particular sword called to him. He knew it was meant to be his.

export default class PrinceEricNobleSwordsman extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '8_WIL',
            internalName: 'prince eric_noble swordsman',
        };
    }
}
