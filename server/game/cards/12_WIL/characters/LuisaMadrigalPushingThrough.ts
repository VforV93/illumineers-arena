import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Challenger> +2 (While challenging, this character gets +2 {S}.)
// flavor_text: "One way . . . or another . . . I'm getting . . . all of you . . . up . . . this mountain!"

export default class LuisaMadrigalPushingThrough extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '62_WIL',
            internalName: 'luisa madrigal_pushing through',
        };
    }
}
