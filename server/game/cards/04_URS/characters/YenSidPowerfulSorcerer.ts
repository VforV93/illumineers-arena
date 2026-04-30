import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TIMELY INTERVENTION When you play this character, if you have a character named Magic Broom in play, you may draw a card. ARCANE STUDY While you have 2 or more Broom characters in play, this character gets +2.

export default class YenSidPowerfulSorcerer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '59_URS',
            internalName: 'yen sid_powerful sorcerer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[TIMELY INTERVENTION] When you play this character, if you have a character named Magic Broom in play, you may draw a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.hasCardInPlayWithTitle('Magic Broom', CardType.Character),
                onTrue: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });

        registrar.addConstantAbility({
            title: '[ARCANE STUDY] While you have 2 or more Broom characters in play, this character gets +2.',
            condition: (context) =>
                context.player.getPlayCharacters({
                    condition: (c) => c.hasSomeSubtype(Subtype.Broom),
                }).length >= 2,
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
