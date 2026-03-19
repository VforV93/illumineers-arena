import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import { CharacterCard } from '../../../core/card/CharacterCard';

export default class DaleFriendInNeed extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '7_AZS',
            internalName: 'dale_friend in need',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, {
            ...properties,
            entersExerted: (context) =>
                !context.player.hasSomePlayCharacter({
                    condition: (card) => card.title?.toLowerCase() === 'chip',
                }),
        });
    }
}
