import { LocationCard } from '../../../core/card/LocationCard';


// flavor_text: Sir Hiss: I say, sire, your mother's castle will be the perfect place to set up our scheme! Prince John: Mommy!

export default class NottinghamPrinceJohnSCastle extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '203_INK',
            internalName: 'nottingham_prince john\'s castle',
        };
    }
}
