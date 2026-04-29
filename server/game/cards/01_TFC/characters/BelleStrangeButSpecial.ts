import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GameStateChangeRequired, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: READ A BOOK During your turn, you may put an additional card from your hand into your inkwell facedown. MY FAVORITE PART! While you have 10 or more cards in your inkwell, this character gets +4.
// flavor_text: Far-off places, daring sword fights, magic spells, a prince in disguise...

export default class BelleStrangeButSpecial extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '142_TFC',
            internalName: 'belle_strange but special',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[READ A BOOK] During your turn, you may put an additional card from your hand into your inkwell facedown.',
            condition: (context) => context.source.owner === context.game.actionPhaseActivePlayer,
            immediateEffect: AbilityHelper.immediateEffects.increaseNumInkableCards({ amount: 1 }),
        });

        registrar.addConstantAbility({
            title: '[MY FAVORITE PART!] While you have 10 or more cards in your inkwell, this character gets +4 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.inkwell.length >= 10,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 4,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
