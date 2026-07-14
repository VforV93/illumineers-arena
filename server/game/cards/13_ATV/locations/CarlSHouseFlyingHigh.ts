import { LocationCard } from '../../../core/card/LocationCard';


// rules_text: \Moving Day\ Once during your turn, you may move chosen character from here to another location for free. If you do, gain 1 lore.

export default class CarlSHouseFlyingHigh extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '142_ATV',
            internalName: 'carl\'s house_flying high',
        };
    }
}
