import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Alert> (This character can challenge as if they had Evasive.)
// flavor_text: "Keep laughing, Dash. It's time to play 'Bowling for Brothers.'" —Violet

export default class VioletParrAtWitsEnd extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '178_WIL',
            internalName: 'violet parr_at wits\' end',
        };
    }
}
