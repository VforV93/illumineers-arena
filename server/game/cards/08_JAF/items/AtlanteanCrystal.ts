import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: SHIELDING LIGHT , 2 — Chosen character gains Resist +2 and Support until the start of your next turn.
export default class AtlanteanCrystal extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '180_JAF',
            internalName: 'atlantean crystal',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[SHIELDING LIGHT] <EXERT>, 2 <INK_COST> — Chosen character gains Resist +2 and Support until the start of your next turn.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    targetPlayer: context.player,
                    effect: [
                        AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 }),
                        AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Support }),
                    ],
                })),
            },
        });
    }
}
