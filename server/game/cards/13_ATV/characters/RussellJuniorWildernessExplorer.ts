import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Assisting the Elderly Badge\ Whenever this character quests, you may move him and one of your other characters to the same location for free.
// flavor_text: “An Explorer is a friend to all, be it plants or fish or tiny mole.”

export default class RussellJuniorWildernessExplorer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '82_ATV',
            internalName: 'russell_junior wilderness explorer',
        };
    }
}
