import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class Longboat extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '132_AZS',
            internalName: 'longboat',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[TAKE IT FOR A SPIN] <EXERT>, 2 <INK_COST> — Chosen character of yours gains Evasive until the start of your next turn.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.target,
                    targetPlayer: context.source.owner,
                    effect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
                })),
            },
        });
    }
}
