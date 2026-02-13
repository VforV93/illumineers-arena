import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { CharacterCard } from '../../../core/card/CharacterCard';


export default class BaymaxLowBattery extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '87_ARI',
            internalName: 'baymax_low battery',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, {
            ...properties,
            entersExerted: true
        });
    }
}
