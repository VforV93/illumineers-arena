import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, GainLoreType, RelativePlayer, TargetMode, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GoldieOGiltCunningProspector extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '87_WHI',
            internalName: 'goldie o\'gilt_cunning prospector',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[CLAIM JUMPER] When you play this character, chosen opponent reveals their hand and discards a location card of your choice.',
            immediateEffect: AbilityHelper.immediateEffects.sequential(
                (context) => [
                    AbilityHelper.immediateEffects.reveal({
                        target: context.player.opponent.hand,
                        useDisplayPrompt: true,
                        promptedPlayer: RelativePlayer.Self,
                        activePromptTitle: 'Opponent\'s hand'
                    }),
                    AbilityHelper.immediateEffects.lookAtAndSelectCard((context) => ({
                        target: context.player.opponent.hand,
                        canChooseFewer: false,
                        immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
                        cardCondition: (card) => card.isLocation()
                    }))
                ]),
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[STRIKE GOLD] Whenever this character quests, you may put a location card from chosen player\'s discard on the bottom of their deck to gain 1 lore.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.Exactly,
                numCards: 1,
                cardTypeFilter: CardType.Location,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Discard,
                immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
            },
            then: (thenContext) => ({
                title: 'Put that location on the bottom of its player\'s deck to gain 1 lore.',
                thenCondition: () => (Array.isArray(thenContext.target) ? thenContext.target.length > 0 : !!thenContext.target),
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.moveToBottomOfDeck({
                        target: thenContext.target,
                    }),
                    AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                ]),
            }),
        });
    }
}
