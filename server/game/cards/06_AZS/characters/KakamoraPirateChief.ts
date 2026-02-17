import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype, WildcardZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HEAD COCONUT Whenever this character quests, you may draw a card, then choose and discard a card to deal 1 damage to chosen character or location. If you discarded a Pirate character card, deal 3 damage instead.

export default class KakamoraPirateChief extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '172_AZS',
            internalName: 'kakamora_pirate chief',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[HEAD COCONUT] Whenever this character quests, you may draw a card, then choose and discard a card to deal 1 damage to chosen character or location. If you discarded a Pirate character card, deal 3 damage instead.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw(),
            ifYouDo: () => ({
                title: 'Choose and discard a card to deal 1 damage to chosen character or location. If you discarded a Pirate character card, deal 3 damage instead.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player,
                    amount: 1,
                    ifYouDoWithDiscardedCards: (_ctx, discardedCards) => {
                        const amount = discardedCards[0]?.isCharacter() && discardedCards[0]?.hasSomeSubtype(Subtype.Pirate) ? 3 : 1;
                        return AbilityHelper.immediateEffects.selectCard({
                            cardTypeFilter: [CardType.Character, CardType.Location],
                            zoneFilter: WildcardZoneName.AnyPlay,
                            immediateEffect: AbilityHelper.immediateEffects.damage({ amount })
                        });
                    }
                }))
            })
        });
    }
}
