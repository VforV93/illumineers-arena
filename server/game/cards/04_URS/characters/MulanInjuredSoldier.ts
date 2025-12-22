import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { CharacterCard } from '../../../core/card/CharacterCard';

export default class MulanInjuredSoldier extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '116_URS',
            internalName: 'mulan_injured soldier'
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, {
            ...properties,
            entersExerted: false,
            entersDamageAmount: 2
        });
    }
}