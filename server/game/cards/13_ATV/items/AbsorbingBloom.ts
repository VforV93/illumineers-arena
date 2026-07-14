import { ItemCard } from '../../../core/card/ItemCard';


// rules_text: \Metamorphosis\ {E}, 1 {I} — If a character was banished in a challenge this turn, draw a card.
// flavor_text: "Oh, this is fascinating! How does it do that?" —Hana, an Illumineer

export default class AbsorbingBloom extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '206_ATV',
            internalName: 'absorbing bloom',
        };
    }
}
