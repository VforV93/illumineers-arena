import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 \I Can Take It\ 1 {I} — Move up to 1 damage from chosen character of yours to this character. Then, if this character has 3 or more damage, move all damage from this character to chosen opposing character.
// TODO: After dealing damage to opposing character, remove all damage from self
export default class LuisaMadrigalConfidentClimber extends CharacterCard {
    protected override getImplementationId () {
        return { id: '60_WIL', internalName: 'luisa madrigal_confident climber' };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[I Can Take It] 1 <INK_COST> — Move up to 1 damage from chosen character of yours to this character. Then, if this character has 3 or more damage, move all damage from this character to chosen opposing character.',
            cost: AbilityHelper.costs.abilityActivationResourceCost(1),
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.distributeHealingAmong((context) => ({
                    amountToDistribute: 1, maxTargets: 1, canDistributeLess: true, canChooseNoTargets: true,
                    controller: RelativePlayer.Self, cardTypeFilter: CardType.Character, isRemoving: true,
                    cardCondition: (card) => card !== context.source,
                })),
                AbilityHelper.immediateEffects.damage((context) => ({ target: context.source, amount: 1 })),
                AbilityHelper.immediateEffects.conditional((context) => ({
                    condition: () => context.source.damage >= 3,
                    onTrue: AbilityHelper.immediateEffects.selectCard({
                        controller: RelativePlayer.Opponent, cardTypeFilter: CardType.Character, zoneFilter: ZoneName.Character,
                        immediateEffect: AbilityHelper.immediateEffects.damage((innerCtx) => ({ amount: context.source.damage })),
                    }),
                })),
                // TODO: After dealing damage to opposing character, remove all damage from self
            ]),
        });
    }
}
