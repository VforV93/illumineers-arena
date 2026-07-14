import { ItemCard } from '../../../core/card/ItemCard';


// rules_text: \Float Away\ When you play this item, choose a location of yours. While this item is in play, that location gains <Evasive>. (Only characters with Evasive can challenge it.) \Out of Sight\ 3 {I} — Return this item to your hand.

export default class BunchOfBalloons extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '140_ATV',
            internalName: 'bunch of balloons',
        };
    }
}
