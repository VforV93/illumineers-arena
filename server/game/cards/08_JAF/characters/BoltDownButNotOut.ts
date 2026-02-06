import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { CharacterCard } from '../../../core/card/CharacterCard';

export default class BoltDownButNotOut extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '29_JAF',
            internalName: 'bolt_down but not out'
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, {
            ...properties,
            entersExerted: true
        });
    }
}
