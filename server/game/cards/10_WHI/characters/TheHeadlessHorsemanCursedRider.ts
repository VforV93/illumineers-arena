import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 5 WITCHING HOUR When you play this character, each player draws 3 cards, then discards 3 cards at random.
// Choose an opposing character and deal 2 damage to them for each action card discarded this way.

export default class TheHeadlessHorsemanCursedRider extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '174_WHI',
            internalName: 'the headless horseman_cursed rider',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        const actionCardsDiscarded = { count: 0 };
        registrar.addWhenPlayedAbility({
            title: '[WITCHING HOUR] When you play this character, each player draws 3 cards, then discards 3 cards at random. Choose an opposing character and deal 2 damage to them for each action card discarded this way.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                actionCardsDiscarded.count = 0;
                return [
                    AbilityHelper.immediateEffects.draw({ target: context.player, amount: 3 }),
                    AbilityHelper.immediateEffects.discardCardsFromOwnHand((innerContext) => ({
                        target: innerContext.player,
                        amount: 3,
                        random: true,
                        ifYouDoWithDiscardedCards: (_ctx, discardedCards) => {
                            actionCardsDiscarded.count += discardedCards.filter((card) => card.isAction()).length;
                            return AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true });
                        }
                    })),
                    AbilityHelper.immediateEffects.draw({ target: context.player.opponent, amount: 3 }),
                    AbilityHelper.immediateEffects.discardCardsFromOwnHand((innerContext) => ({
                        target: innerContext.player.opponent,
                        amount: 3,
                        random: true,
                        ifYouDoWithDiscardedCards: (_ctx, discardedCards) => {
                            actionCardsDiscarded.count += discardedCards.filter((card) => card.isAction()).length;
                            return AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true });
                        }
                    })),
                ];
            }),
            then: () => ({
                title: `Deal ${2 * actionCardsDiscarded.count} damage to chosen opposing character.`,
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.damage(() => ({
                        amount: 2 * actionCardsDiscarded.count
                    }))
                }
            })
        });
    }
}
