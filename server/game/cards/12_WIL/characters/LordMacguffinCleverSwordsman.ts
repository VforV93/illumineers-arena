import AbilityHelper from '../../../AbilityHelper';
import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Wait for It . . .\ This character may enter play exerted to deal 3 damage to chosen damaged character.
// flavor_text: "We'll find our way back to the Illuminary if we have to fight through every plant in Lorcana."

export default class LordMacguffinCleverSwordsman extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '78_WIL',
            internalName: 'lord macguffin_clever swordsman',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, { ...properties, mayEnterExerted: true });
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Wait for It . . .] This character may enter play exerted to deal 3 damage to chosen damaged character.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.source.exerted === true,
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: WildcardRelativePlayer.Any,
                    cardCondition: (card) => card.isCharacter() && card.damage > 0,
                    immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 3 }),
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            }),
        });
    }
}
