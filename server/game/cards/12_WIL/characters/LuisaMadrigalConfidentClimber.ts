import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Shift> 3 {I} (You may pay 3 {I} to play this on top of one of your characters named Luisa Madrigal.) \I Can Take It\ 1 {I} — Move up to 1 damage from chosen character of yours to this character. Then, if this character has 3 or more damage, move all damage from this character to chosen opposing character.

export default class LuisaMadrigalConfidentClimber extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '60_WIL',
            internalName: 'luisa madrigal_confident climber',
        };
    }
}
