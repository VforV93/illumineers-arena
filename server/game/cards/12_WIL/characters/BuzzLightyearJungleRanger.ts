import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: <Shift> 5 {I} \Take Charge\ When you play this character, you may return an action card with cost 7 or less from your discard to your hand. \Advanced Training\ Whenever you play an action, chosen character gets +1 {L} this turn.

export default class BuzzLightyearJungleRanger extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '241_WIL',
            internalName: 'buzz lightyear_jungle ranger',
        };
    }
}
