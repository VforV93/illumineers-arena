import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class DetectiveSBadge extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '166_WHI',
            internalName: 'detective\'s badge',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[PROTECT AND SERVE] <EXERT>, 1 <INK_COST> — Chosen character gains Resist +1 and the Detective classification until the start of your next turn.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1)
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                    effect: [
                        AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
                        AbilityHelper.ongoingEffects.gainSubtype(Subtype.Detective)
                    ]
                })
            }
        });
    }
}
