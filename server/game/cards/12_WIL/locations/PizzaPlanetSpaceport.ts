import { LocationCard } from '../../../core/card/LocationCard';


// rules_text: \You Are Clear to Enter\ Your Toy characters can move here for free. \Heavily Guarded\ Whenever a character is challenged while here, each opponent loses 1 lore.

export default class PizzaPlanetSpaceport extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '102_WIL',
            internalName: 'pizza planet_spaceport',
        };
    }
}
