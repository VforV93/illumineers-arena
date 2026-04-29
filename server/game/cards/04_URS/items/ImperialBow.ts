import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: WITHIN RANGE <EXERT>, 1 — Chosen Hero character gains Challenger +2 and Evasive this turn. (They get +2 while challenging. They can challenge characters with Evasive.)

export default class ImperialBow extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '201_URS',
            internalName: 'imperial bow',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[WITHIN RANGE] <EXERT>, 1 <INK_COST> — Chosen Hero character gains Challenger +2 and Evasive this turn.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card) => card.hasSomeSubtype(Subtype.Hero),
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 }),
                    })),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
                    })),
                ]),
            },
        });
    }
}
