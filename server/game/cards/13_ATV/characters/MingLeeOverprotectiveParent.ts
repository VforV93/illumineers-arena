import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \You're Grounded\ When you shift a character on top of this character, chosen opposing exerted character can't ready at the start of their next turn.
// flavor_text: “How could she do this to her own <mother>?”

export default class MingLeeOverprotectiveParent extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '49_ATV',
            internalName: 'ming lee_overprotective parent',
        };
    }
}
