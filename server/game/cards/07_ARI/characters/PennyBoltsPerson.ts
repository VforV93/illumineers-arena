import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PennyBoltsPerson extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '21_ARI',
            internalName: 'penny_bolt\'s person'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ENDURING LOYALTY] When you play this character, you may remove up to 2 damage from chosen character and they gain Resist +1 until the start of your next turn.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                    AbilityHelper.immediateEffects.distributeHealingAmong({
                        cardCondition: (card, context) =>
                            card.isCharacter() &&
                            card.damage > 0 &&
                            card.uuid === context.target.uuid,
                        amountToDistribute: 2,
                        // controller: RelativePlayer.Self,
                        canChooseNoTargets: true,
                        canDistributeLess: true,
                        cardTypeFilter: CardType.Character,
                        maxTargets: 1,
                        isRemoving: true,
                    }),
                    // AbilityHelper.immediateEffects.heal((ctx) => ({
                    //     target: ctx.target,
                    //     amount: 2
                    //     // amount: Math.min(2, ctx.target?.damage ?? 0)
                    // })),
                    AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((ctx) => ({
                        target: ctx.target,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
                        targetPlayer: ctx.player
                    }))
                ])
            }
        });
    }
}


