import { CharacterCard } from '../../../core/card/CharacterCard';

// rules_text: (none)
// flavor_text: "Environment appears habitable, but the flora seems to have undergone some strange mutations. Could be Zurg's influence."

export default class BuzzLightyearSpaceRanger extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '76_WIL',
            internalName: 'buzz lightyear_space ranger',
        };
    }
}
