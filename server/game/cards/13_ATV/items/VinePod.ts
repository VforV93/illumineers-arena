import { ItemCard } from '../../../core/card/ItemCard';


// rules_text: \Fragile Husk\ This item enters play exerted. \Regenerate\ {E}, 1 {I} — Banish chosen character of yours. You may play a character with the same name as that character for free.

export default class VinePod extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '107_ATV',
            internalName: 'vine pod',
        };
    }
}
