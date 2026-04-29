import { CharacterCard } from '../../../core/card/CharacterCard';
import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';

// rules_text: YAWN! This character enters play exerted.
// flavor_text: He never gets tired of naps.

export default class SleepyNoddingOff extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '21_ROF',
            internalName: 'sleepy_nodding off',
        };
    }

    public override buildPlayCardAction (properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, {
            ...properties,
            entersExerted: true,
        });
    }
}
