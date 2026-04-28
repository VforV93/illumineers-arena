import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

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
                    condition: (card) => card.hasName('Chip'),
                }),
        });
    }

    public override setupCardAbilities(_registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({ name: '[CHIP\'S PARTNER]', text: 'This character enters play exerted unless you have a character named Chip in play.' });
    }
}
