import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import { AbilityType, CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// TODO: FOREST HOME — "Your characters named Robin Hood may move here for free."
// Character-specific free move cost requires a mechanism not yet supported by the location system.
// The move cost discount system (getMoveCostDiscount) is on the character side, not the location side.
export default class SherwoodForestOutlawHideaway extends LocationCard {
    protected override getImplementationId() {
        return {
            id: '101_SSK',
            internalName: 'sherwood forest_outlaw hideaway',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        this.addPrintedTextAbility({
            name: '[FAMILIAR TERRAIN]',
            text: 'Characters gain Ward and "<EXERT>, 1 <INK_COST> — Deal 2 damage to chosen damaged character" while here.'
        });

        // FAMILIAR TERRAIN — Characters gain Ward while here.
        registrar.addConstantAbility({
            title: '[FAMILIAR TERRAIN] Characters gain Ward while here.',
            hideFromPanel: true,
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Ward)
        });

        // FAMILIAR TERRAIN — Characters gain "<EXERT>, 1 — Deal 2 damage to chosen damaged character" while here.
        registrar.addConstantAbility({
            title: '[FAMILIAR TERRAIN] Characters gain "<EXERT>, 1 — Deal 2 damage to chosen damaged character" while here.',
            hideFromPanel: true,
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.isInLocation(context.source),
            ongoingEffect: AbilityHelper.ongoingEffects.gainAbility({
                type: AbilityType.Effect,
                title: '<EXERT>, 1 <INK_COST> — Deal 2 damage to chosen damaged character.',
                cost: [
                    AbilityHelper.costs.exhaustSelf(),
                    AbilityHelper.costs.abilityActivationResourceCost(1)
                ],
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    controller: WildcardRelativePlayer.Any,
                    zoneFilter: ZoneName.Character,
                    cardCondition: (card) => card.isCharacter() && card.damage > 0,
                    immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
                }
            })
        });
    }
}
