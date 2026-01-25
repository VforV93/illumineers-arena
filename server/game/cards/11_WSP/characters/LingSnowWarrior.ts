import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, ZoneName } from '../../../core/Constants';

export default class LingSnowWarrior extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '75_WSP',
            internalName: 'ling_snow warrior',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[BUILDING MUSCLES] 1 <INK_COST> — Chosen character gets +1 <STRENGTH> this turn.',
            cost: [AbilityHelper.costs.abilityActivationResourceCost(1)],
            targetResolver: { cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: 1,
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0
                    })
                }) }
        });
    }
}

