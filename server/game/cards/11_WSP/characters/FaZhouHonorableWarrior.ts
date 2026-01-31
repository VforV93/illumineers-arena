import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { CharacterCard } from '../../../core/card/CharacterCard';

export default class FaZhouHonorableWarrior extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '110_WSP',
            internalName: 'fa zhou_honorable warrior'
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, {
            ...properties,
            entersDamageAmount: 2
        });
    }
}
