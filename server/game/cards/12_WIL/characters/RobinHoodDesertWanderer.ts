import { CharacterCard } from '../../../core/card/CharacterCard';


// flavor_text: "I say, those glowing symbols look interesting. I think it's time to go in for a closer look!"

export default class RobinHoodDesertWanderer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '137_WIL',
            internalName: 'robin hood_desert wanderer',
        };
    }
}
