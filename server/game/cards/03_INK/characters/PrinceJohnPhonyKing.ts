import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: COLLECT TAXES Whenever this character quests, each opponent with more lore than you loses 2 lore.
// flavor_text: Too late to be known as John the First, he's sure to be known as John the Worst! —Sheriff of Nottingham

export default class PrinceJohnPhonyKing extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '83_INK',
            internalName: 'prince john_phony king',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[COLLECT TAXES] Whenever this character quests, each opponent with more lore than you loses 2 <LORE>.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.opponent.lore > context.player.lore,
                onTrue: AbilityHelper.immediateEffects.gainLore({
                    target: context.player.opponent,
                    loreAmount: -2,
                    type: GainLoreType.Other,
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
