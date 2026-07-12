import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \The Bottom Line\ While you have more cards in your inkwell than each opposing player, this character gets +2 {L} and gains <Ward>. (Opponents can't choose them except to challenge.)

export default class HenryJWaternooseIiiChiefExecutiveOfficer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '163_ATV',
            internalName: 'henry j. waternoose iii_chief executive officer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        const hasMoreInkThanOpponent = (context) => context.source.controller.inkwell.length > context.source.controller.opponent.inkwell.length;

        this.addPrintedTextAbility({
            name: '[THE BOTTOM LINE]',
            text: 'While you have more cards in your inkwell than each opposing player, this character gets +2 <LORE> and gains Ward.'
        });

        registrar.addConstantAbility({
            title: '[The Bottom Line] While you have more cards in your inkwell than each opposing player, this character gets +2 <LORE>.',
            hideFromPanel: true,
            matchTarget: (card, context) => card === context.source,
            condition: hasMoreInkThanOpponent,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 2, moveCost: 0, singerValue: 0 }),
        });

        registrar.addConstantAbility({
            title: '[The Bottom Line] While you have more cards in your inkwell than each opposing player, this character gains Ward.',
            hideFromPanel: true,
            matchTarget: (card, context) => card === context.source,
            condition: hasMoreInkThanOpponent,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Ward),
        });
    }
}
