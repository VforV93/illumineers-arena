import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class StitchLittleTrickster extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '26_AZS',
            internalName: 'stitch_little trickster',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[NEED A HAND?] 1 <INK_COST> — This character gets +1 <STRENGTH> this turn.',
            cost: [AbilityHelper.costs.abilityActivationResourceCost(1)],
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 1,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0
                })
            }))
        });
    }
}
