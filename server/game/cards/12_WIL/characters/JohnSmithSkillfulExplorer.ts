import { CharacterCard } from '../../../core/card/CharacterCard';


// flavor_text: "Look alive, men. There's plenty of fish in this river!"

export default class JohnSmithSkillfulExplorer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '192_WIL',
            internalName: 'john smith_skillful explorer',
        };
    }
}
