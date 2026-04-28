import AbilityHelper from '../../../AbilityHelper';
import { PlayCharacterAction } from '../../../actions/PlayCharacterAction';
import type { IPlayCardActionProperties } from '../../../core/ability/PlayCardAction';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Difficult Journey\ This character enters play with 1 damage. \Devoted Family\ When you play this character, if you have another Madrigal character in play, you may remove up to 1 damage from him.

export default class PedroMadrigalFamilyPatriarch extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '5_WIL',
            internalName: 'pedro madrigal_family patriarch',
        };
    }

    public override buildPlayCardAction(properties: IPlayCardActionProperties) {
        return new PlayCharacterAction(this.game, this, { ...properties, entersDamageAmount: 1 });
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({ name: '[Difficult Journey]', text: 'This character enters play with 1 damage.' });
        registrar.addWhenPlayedAbility({
            title: '[Devoted Family] When you play this character, if you have another Madrigal character in play, you may remove up to 1 damage from him.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters({ condition: (c) => c !== context.source && c.hasSomeSubtype(Subtype.Madrigal) }).length > 0,
                onTrue: AbilityHelper.immediateEffects.distributeHealingAmong((ctx) => ({
                    amountToDistribute: 1,
                    canDistributeLess: true,
                    canChooseNoTargets: true,
                    maxTargets: 1,
                    isRemoving: true,
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    cardCondition: (card) => card === ctx.source,
                })),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
