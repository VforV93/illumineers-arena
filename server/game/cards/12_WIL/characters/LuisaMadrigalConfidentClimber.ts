import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 \I Can Take It\ 1 {I} — Move up to 1 damage from chosen character of yours to this character. Then, if this character has 3 or more damage, move all damage from this character to chosen opposing character.
export default class LuisaMadrigalConfidentClimber extends CharacterCard {
    protected override getImplementationId () {
        return { id: '60_WIL', internalName: 'luisa madrigal_confident climber' };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[I Can Take It] 1 <INK_COST> — Move up to 1 damage from chosen character of yours to this character. Then, if this character has 3 or more damage, move all damage from this character to chosen opposing character.',
            cost: AbilityHelper.costs.abilityActivationResourceCost(1),
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                // Step 1: Remove up to 1 damage from a friendly character (not self)
                AbilityHelper.immediateEffects.distributeHealingAmong((context) => ({
                    amountToDistribute: 1, maxTargets: 1, canDistributeLess: true, canChooseNoTargets: true,
                    controller: RelativePlayer.Self, cardTypeFilter: CardType.Character, isRemoving: true,
                    cardCondition: (card) => card !== context.source,
                })),
                // Step 2: Put 1 damage on self (the damage "moved" to Luisa)
                AbilityHelper.immediateEffects.damage((context) => ({ target: context.source, amount: 1 })),
                // Step 3: If Luisa has 3+ damage, move ALL her damage to a chosen opposing character
                AbilityHelper.immediateEffects.conditional((context) => {
                    const damageOnSelf = context.source.damage;
                    return {
                        condition: () => damageOnSelf >= 3,
                        onTrue: AbilityHelper.immediateEffects.selectCard({
                            controller: RelativePlayer.Opponent, cardTypeFilter: CardType.Character, zoneFilter: ZoneName.Character,
                            immediateEffect: AbilityHelper.immediateEffects.sequential([
                                // Deal damage equal to Luisa's damage to the chosen opposing character
                                AbilityHelper.immediateEffects.damage(() => ({ amount: damageOnSelf })),
                                // Remove all damage from Luisa (completing the "move")
                                AbilityHelper.immediateEffects.heal({ target: context.source, amount: damageOnSelf, isRemoving: true }),
                            ]),
                        }),
                    };
                }),
            ]),
        });
    }
}
