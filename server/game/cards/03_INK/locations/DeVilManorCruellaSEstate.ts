import { LocationCard } from '../../../core/card/LocationCard';


// flavor_text: They say the ol' place is haunted, or bewitched, or some such fiddle-faddle. —Colonel

export default class DeVilManorCruellaSEstate extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '100_INK',
            internalName: 'de vil manor_cruella\'s estate',
        };
    }
}
