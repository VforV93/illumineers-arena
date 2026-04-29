import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: NOT FOR YOU When you play this character, each opponent with more lore than you loses 1 lore.
// flavor_text: Make no mistake: this time I will make certain the key remains safe!

export default class LadyTremaineOverbearingMatriarch extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '111_ROF',
            internalName: 'lady tremaine_overbearing matriarch',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[NOT FOR YOU] When you play this character, each opponent with more lore than you loses 1 <LORE>.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.opponent.lore > context.player.lore,
                onTrue: AbilityHelper.immediateEffects.gainLore({
                    target: context.player.opponent,
                    loreAmount: -1,
                    type: GainLoreType.Other,
                }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
