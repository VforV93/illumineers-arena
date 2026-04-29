import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RobinHoodSneakySleuth extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '88_SSK',
            internalName: 'robin hood_sneaky sleuth',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[CLEVER PLAN] This character gets +1 <LORE> for each opposing damaged character in play.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, context) => {
                const damagedCount = context.player.opponent
                    .getPlayCharacters()
                    .filter((c) => c.damage > 0).length;

                return {
                    strength: 0,
                    willpower: 0,
                    lore: damagedCount,
                    moveCost: 0,
                    singerValue: 0
                };
            })
        });
    }
}
