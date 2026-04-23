import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Evasive> (Only characters with Evasive can challenge this character.)
// flavor_text: "Oh, gosh!"

export default class BashfulRidingTheRails extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '39_WIL',
            internalName: 'bashful_riding the rails',
        };
    }
}
