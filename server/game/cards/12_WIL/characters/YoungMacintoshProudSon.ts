import { CharacterCard } from '../../../core/card/CharacterCard';


// flavor_text: "We've got the strength and we've got the swords. What vine could stand against all of that, right Da?"

export default class YoungMacintoshProudSon extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '180_WIL',
            internalName: 'young macintosh_proud son',
        };
    }
}
