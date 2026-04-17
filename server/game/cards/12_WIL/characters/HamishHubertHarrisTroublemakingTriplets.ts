import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Evasive> (Only characters with Evasive can challenge this character.)
// flavor_text: "Oh, aye, they're slippery little devils. Ye should see what they did to the garden." —Merida

export default class HamishHubertHarrisTroublemakingTriplets extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '70_WIL',
            internalName: 'hamish, hubert & harris_troublemaking triplets',
        };
    }
}
