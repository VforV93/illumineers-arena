import { CharacterCard } from '../../../core/card/CharacterCard';


export default class LaunchpadSkyPatrol extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '143_ATV',
            internalName: 'launchpad_sky patrol',
        };
    }
}
