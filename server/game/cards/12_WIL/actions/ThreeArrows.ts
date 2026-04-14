import { ActionCard } from '../../../core/card/ActionCard';


// rules_text: Deal 2 damage to chosen character. Then, you may deal 1 damage to another chosen character.
// flavor_text: “I am Merida. Firstborn descendant of Clan DunBroch. And I'll be shooting for my own hand." —Merida

export default class ThreeArrows extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '197_WIL',
            internalName: 'three arrows',
        };
    }
}
