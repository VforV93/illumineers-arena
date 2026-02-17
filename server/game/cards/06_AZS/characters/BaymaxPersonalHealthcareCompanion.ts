import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: FULLY CHARGED If you have an Inventor character in play, you pay 1 less to play this character. YOU SAID 'OW' 2 <INK_COST> — Remove up to 1 damage from another chosen character.

export default class BaymaxPersonalHealthcareCompanion extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '156_AZS',
            internalName: 'baymax_personal healthcare companion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[FULLY CHARGED] If you have an Inventor character in play, you pay 1 less to play this character.',
            condition: (context) => context.player.hasSomePlayCharacter({
                condition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Inventor)
            }),
            amount: 1
        });

        registrar.addActionAbility({
            title: '[YOU SAID \'OW\'] 2 <INK_COST> — Remove up to 1 damage from another chosen character.',
            cost: AbilityHelper.costs.abilityActivationResourceCost(2),
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card, context) => card.uuid !== context.source.uuid && card.isCharacter() && (card.damage ?? 0) > 0,
                immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((context) => ({
                    amountToDistribute: 1,
                    maxPerTarget: 1,
                    canDistributeLess: true,
                    canChooseNoTargets: true,
                    controller: WildcardRelativePlayer.Any,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    cardCondition: (card) => context.target != null && card === context.target,
                    isRemoving: true,
                    maxTargets: 1
                }))
            }
        });
    }
}
