import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Evasive> (Only characters with Evasive can challenge this character.) <Reckless> (This character can't quest and must challenge each turn if able.)
// flavor_text: "<Anything's> edible if ya fry it!"

export default class JebidiahFarnsworthCookie extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '117_WIL',
            internalName: 'jebidiah farnsworth_cookie',
        };
    }
}
