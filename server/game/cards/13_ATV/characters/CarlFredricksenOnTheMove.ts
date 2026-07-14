import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Moving Partner\ Whenever you play a location, you may move this character and up to 1 of your other characters to that location for free. \Adventure Awaits\ Whenever this character quests while at a location, draw cards equal to that location's {L}.

export default class CarlFredricksenOnTheMove extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '113_ATV',
            internalName: 'carl fredricksen_on the move',
        };
    }
}
