import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPutIntoDiscardThisTurnWatcher } from '../../../stateWatchers/CardsPutIntoDiscardThisTurnWatcher';

// rules_text: \Found Equipment\ {E} — If you discarded a card this turn, chosen character of yours gains <Resist> +1 until the start of your next turn. (Damage dealt to them is reduced by 1.)

export default class DiscardedArmor extends ItemCard {
    private cardsPutIntoDiscardThisTurnWatcher: CardsPutIntoDiscardThisTurnWatcher;

    protected override getImplementationId () {
        return {
            id: '204_ATV',
            internalName: 'discarded armor',
        };
    }

    public override setupStateWatchers (registrar: StateWatcherRegistrar) {
        this.cardsPutIntoDiscardThisTurnWatcher = AbilityHelper.stateWatchers.cardsPutIntoDiscardThisTurn(registrar, this);
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[Found Equipment] <EXERT> — If you discarded a card this turn, chosen character of yours gains Resist +1 until the start of your next turn.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                    condition: () => this.cardsPutIntoDiscardThisTurnWatcher.countCardsEnteredDiscard((entry) => entry.owner === context.player) > 0,
                    onTrue: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
                    }),
                    onFalse: AbilityHelper.immediateEffects.noAction(),
                })),
            },
        });
    }
}
