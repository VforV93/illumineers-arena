import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { AbilityType, CardType, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class MedallionWeights extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '132_URS',
            internalName: 'medallion weights',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[DISCIPLINE AND STRENGTH] <EXERT>, 2 <INK_COST> — Chosen character gets +2 <STRENGTH> this turn. Whenever they challenge another character this turn, you may draw a card.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(2)],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                    AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.modifyStats({
                            strength: 2,
                            willpower: 0,
                            lore: 0,
                            moveCost: 0,
                            singerValue: 0
                        })
                    })),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.gainAbility({
                            title: 'Whenever this character challenges another character this turn, you may draw a card.',
                            type: AbilityType.Triggered,
                            when: {
                                onAttackDeclared: (event, abilityContext) =>
                                    event.attack.attacker === abilityContext.source &&
                                    event.attack.targets?.some((target) => target.isCharacter())
                            },
                            optional: true,
                            immediateEffect: AbilityHelper.immediateEffects.draw()
                        })
                    }))
                ])
            }
        });
    }
}
