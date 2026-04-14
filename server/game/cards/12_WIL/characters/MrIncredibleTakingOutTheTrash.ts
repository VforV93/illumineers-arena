import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Ka-Pow!\ When you play this character, you may deal 2 damage to chosen opposing Robot or Villain character.
// flavor_text: “Heavyweight problems need heavyweight solutions.” —Mr. Incredible

export default class MrIncredibleTakingOutTheTrash extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '185_WIL',
            internalName: 'mr. incredible_taking out the trash',
        };
    }
}
