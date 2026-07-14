import { ItemCard } from '../../../core/card/ItemCard';


// rules_text: \Siphon\ Whenever an opposing character quests, you gain 1 lore unless their player pays 1 {I}. \Radiant Bloom\ {E}, 2 {I} — Gain 1 lore.
// flavor_text: "Soon it'll drain every drop of ink in Lorcana . . ." —Hana, an Illumineer

export default class SourceOfTheVine extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '72_ATV',
            internalName: 'source of the vine',
        };
    }
}
