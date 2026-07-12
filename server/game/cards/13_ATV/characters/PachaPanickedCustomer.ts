import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Reckless> (This character can't quest and must challenge each turn if able.) \Adrenaline Surge\ During your turn, this character gets +4 {S}.

export default class PachaPanickedCustomer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '118_ATV',
            internalName: 'pacha_panicked customer',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Adrenaline Surge] During your turn, this character gets +4 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.owner === context.game.actionPhaseActivePlayer,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 4, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
        });
    }
}
