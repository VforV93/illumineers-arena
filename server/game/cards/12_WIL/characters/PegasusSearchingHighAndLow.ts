import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Evasive> (Only characters with Evasive can challenge this character.)
// flavor_text: Lorcana had changed. It felt <bigger> somehow. But no matter how big it got, he was determined to find his friend.

export default class PegasusSearchingHighAndLow extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '106_WIL',
            internalName: 'pegasus_searching high and low',
        };
    }
}
