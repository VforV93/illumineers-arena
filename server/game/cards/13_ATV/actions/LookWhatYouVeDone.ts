import { ActionCard } from '../../../core/card/ActionCard';


// rules_text: Deal 2 damage to chosen character. During your turn, when you discard this card, you may play it from your discard. (You pay all costs.)

export default class LookWhatYouVeDone extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '200_ATV',
            internalName: 'look what you\'ve done',
        };
    }
}
