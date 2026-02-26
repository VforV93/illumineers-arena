// rules_text: THERE'S NO ONE I'D RATHER BE THAN ME Villain characters gain ", 3 — Play a character with the same name as this character for free" while here.

import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { AbilityType, CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class BadAnonVillainSupportCenter extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '203_SSK',
            internalName: 'bad-anon_villain support center',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[THERE\'S NO ONE I\'D RATHER BE THAN ME] Villain characters gain "<EXERT>, 3 <INK_COST> — Play a character with the same name as this character for free" while here.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.isInLocation(context.source) &&
                card.hasSomeSubtype(Subtype.Villain),
            ongoingEffect: AbilityHelper.ongoingEffects.gainAbility({
                title: '<EXERT>, 3 <INK_COST> — Play a character with the same name as this character for free.',
                type: AbilityType.Effect,
                cost: [
                    AbilityHelper.costs.exhaustSelf(),
                    AbilityHelper.costs.abilityActivationResourceCost(3)
                ],
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Hand,
                    cardCondition: (card, context) => card.title === context.source.title,
                    immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                        playAsType: CardType.Character,
                        adjustCost: { costAdjustType: CostAdjustType.Free }
                    })
                }
            })
        });
    }
}
