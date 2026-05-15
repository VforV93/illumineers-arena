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
            immediateEffect: AbilityHelper.immediateEffects.moveDamage((context) => ({
                cardCondition: (card) => card !== context.source,
                amountToDistribute: 1,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                canChooseNoTargets: true,
                maxTargets: 1,
                destinationTarget: context.source,
            })),
            then: (thenContext) => ({
                title: 'Move all damage from this character to chosen opposing character.',
                thenCondition: () => thenContext.source.damage >= 3,
                immediateEffect: AbilityHelper.immediateEffects.selectCard({
                    controller: RelativePlayer.Opponent,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    canChooseNoCards: false,
                    immediateEffect: AbilityHelper.immediateEffects.moveDamage((ctx) => ({
                        amountToDistribute: ctx.source.damage,
                        target: ctx.source,
                        controller: RelativePlayer.Self,
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        canDistributeLess: false,
                        canChooseNoTargets: false,
                        maxTargets: 1,
                        destinationTarget: (dCtx) => {
                            const picked = dCtx.targets.target;
                            return Array.isArray(picked) ? picked[0] : picked;
                        },
                    })),
                }),
            }),
        });
    }
}
