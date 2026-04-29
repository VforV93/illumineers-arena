import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Key Accessory\ {E} — Ready chosen item.
// \All the Basics\ While you have an item named Super Suit in play, this character gains <Ward>.

export default class EdnaModeSuperSuitDesigner extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '149_WIL',
            internalName: 'edna mode_super suit designer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[Key Accessory] <EXERT> — Ready chosen item.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Item,
                immediateEffect: AbilityHelper.immediateEffects.ready((ctx) => ({ target: ctx.target })),
            },
        });

        registrar.addConstantAbility({
            title: '[All the Basics] While you have an item named Super Suit in play, this character gains <Ward>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.hasCardInPlayWithTitle('Super Suit', CardType.Item),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Ward),
        });
    }
}
