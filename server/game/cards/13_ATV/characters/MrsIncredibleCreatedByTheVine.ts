import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Torrent\ Whenever one of your Floodborn characters quests, you pay 1 {I} less for the next character you shift this turn.
// flavor_text: The vine's copy took her most valuable possession: her identity.

export default class MrsIncredibleCreatedByTheVine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '51_ATV',
            internalName: 'mrs. incredible_created by the vine',
        };
    }
}
