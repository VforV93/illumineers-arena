import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, GainLoreType, KeywordName, RelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: MCDUCK HEIRLOOM When you play this item, you may put the top card of your deck facedown under one of your characters or locations with Boost. BATTLE ANTHEM Whenever one of your characters or locations with a card under them is challenged, gain 1 lore.

export default class BlessedBagpipes extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '101_WHI',
            internalName: 'blessed bagpipes',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[MCDUCK HEIRLOOM] When you play this item, you may put the top card of your deck facedown under one of your characters or locations with Boost.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: [CardType.Character, CardType.Location],
                zoneFilter: WildcardZoneName.AnyPlay,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.hasSomeKeyword(KeywordName.Boost),
                immediateEffect: AbilityHelper.immediateEffects.putCardUnder()
            }
        });

        registrar.addTriggeredAbility({
            title: '[BATTLE ANTHEM] Whenever one of your characters or locations with a card under them is challenged, gain 1 lore.',
            when: {
                onAttackDeclared: (event, context) => {
                    const targets = event.attack.getAllTargets();
                    return targets.some((target) =>
                        target.owner === context.source.owner &&
                        target.numberOfCardsUnder() > 0 &&
                        (target.isCharacter() || target.isLocation())
                    );
                }
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 1,
                type: GainLoreType.Other
            })
        });
    }
}
