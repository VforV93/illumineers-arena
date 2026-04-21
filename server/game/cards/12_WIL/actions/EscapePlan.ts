import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsPutIntoDiscardThisTurnWatcher } from '../../../stateWatchers/CardsPutIntoDiscardThisTurnWatcher';

// rules_text: You can't play this action unless 2 or more cards were put into your discard this turn. Each player chooses 2 of their characters and puts them into their inkwell facedown and exerted.

export default class EscapePlan extends ActionCard {
    private cardsPutIntoDiscardThisTurnWatcher: CardsPutIntoDiscardThisTurnWatcher;

    protected override getImplementationId () {
        return {
            id: '164_WIL',
            internalName: 'escape plan',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsPutIntoDiscardThisTurnWatcher = AbilityHelper.stateWatchers.cardsPutIntoDiscardThisTurn(registrar, this);
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.addPlayRestrictionAbility({
            title: 'You can\'t play this action unless 2 or more cards were put into your discard this turn.',
            restrictedActionCondition: (context) =>
                this.cardsPutIntoDiscardThisTurnWatcher.countCardsEnteredDiscard(
                    (entry) => entry.owner === context.player
                ) < 2,
        });

        registrar.setActionAbility({
            title: 'Each player chooses 2 of their characters and puts them into their inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.selectCard({
                    mode: TargetMode.Exactly,
                    numCards: 2,
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.inkCard(),
                }),
                AbilityHelper.immediateEffects.selectCard({
                    mode: TargetMode.Exactly,
                    numCards: 2,
                    choosingPlayer: RelativePlayer.Opponent,
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Opponent,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.inkCard(),
                }),
            ]),
        });
    }
}
