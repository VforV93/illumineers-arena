import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 2 (You may pay 2 to play this on top of one of your characters named Aurora.) PRESERVER Opponents can't choose your items for abilities or effects. ROYAL INVENTORY one of your items — Look at the top card of your deck and put it on either the top or the bottom of your deck.

export default class AuroraLoreGuardian extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '140_URS',
            internalName: 'aurora_lore guardian',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        // PRESERVER: Opponents can't choose your items for abilities or effects.
        registrar.addConstantAbility({
            title: '[PRESERVER] Opponents can\'t choose your items for abilities or effects.',
            matchTarget: (card, context) =>
                card.isItem() && card.controller === context.source.controller,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.AbilityTarget,
            }),
        });

        // ROYAL INVENTORY: Exert one of your items — Look at the top card of your deck and put it on top or bottom.
        registrar.addActionAbility({
            title: '[ROYAL INVENTORY] Exert one of your items — Look at the top card of your deck and put it on either the top or the bottom of your deck.',
            cost: [AbilityHelper.costs.exertCards({
                cardTypeFilter: CardType.Item,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Item,
                mode: 'exactly' as any,
                numCards: 1,
            })],
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: false,
                revealSelected: false,
                selectCount: 1,
                searchCount: 1,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
                remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck({}),
            }),
        });
    }
}
