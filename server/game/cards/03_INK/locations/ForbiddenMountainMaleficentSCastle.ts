import { LocationCard } from '../../../core/card/LocationCard';


// flavor_text: An eerie quiet surrounds the castle—but beware of the dangerous occupant within.

export default class ForbiddenMountainMaleficentSCastle extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '66_INK',
            internalName: 'forbidden mountain_maleficent\'s castle',
        };
    }
}
