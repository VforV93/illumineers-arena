import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Victor's Reward\ During your turn, whenever one of your Floodborn characters banishes another character in a challenge, gain 1 lore. \Fill the Ranks\ During an opponent's turn, whenever one of your Floodborn characters is banished, draw a card.

export default class ScarCreatedByTheVine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '194_ATV',
            internalName: 'scar_created by the vine',
        };
    }
}
