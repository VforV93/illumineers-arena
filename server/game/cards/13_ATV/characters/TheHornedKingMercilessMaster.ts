import { CharacterCard } from '../../../core/card/CharacterCard';


// rules_text: \Cauldron's Power\ While this character is exerted, you may play characters from your discard. If you do, they enter play exerted. (You pay all costs.)

export default class TheHornedKingMercilessMaster extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '22_ATV',
            internalName: 'the horned king_merciless master',
        };
    }
}
