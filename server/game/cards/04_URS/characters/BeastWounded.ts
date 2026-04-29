import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { CharacterCard } from '../../../core/card/CharacterCard';

// rules_text: THAT HURTS! This character enters play with 4 damage.
// flavor_text: It wasn't the severity of the wounds but the sickly substance that caused such unbearable pain.

export default class BeastWounded extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '103_URS',
            internalName: 'beast_wounded',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, { ...properties, entersDamageAmount: 4 });
    }
}
