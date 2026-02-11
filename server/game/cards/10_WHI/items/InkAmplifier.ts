import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { RelativePlayer } from '../../../core/Constants';
import type { StateWatcherRegistrar } from '../../../core/stateWatcher/StateWatcherRegistrar';
import type { CardsDrawnThisTurnWatcher } from '../../../stateWatchers/CardsDrawnThisTurnWatcher';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class InkAmplifier extends ItemCard {
    private cardsDrawnThisTurnWatcher: CardsDrawnThisTurnWatcher;

    protected override getImplementationId() {
        return {
            id: '167_WHI',
            internalName: 'ink amplifier',
        };
    }

    protected override setupStateWatchers(registrar: StateWatcherRegistrar): void {
        this.cardsDrawnThisTurnWatcher = AbilityHelper.stateWatchers.cardsDrawnThisTurn(registrar, this);
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[ENERGY CAPTURE] Whenever an opponent draws a card during their turn, if it\'s the second card they\'ve drawn this turn, you may put the top card of your deck into your inkwell facedown and exerted.',
            when: {
                onCardsDrawn: (event, context) =>
                    event.player === context.source.owner.opponent &&
                    context.game.actionPhaseActivePlayer === context.source.owner.opponent
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => {
                const opponent = context.source.owner.opponent;
                const totalDrawnNow = this.cardsDrawnThisTurnWatcher.drawnCardsAmount(opponent);
                const amountInThisEvent = context.event.cards?.length ?? context.event.amount ?? 1;
                const drawnBeforeThisEvent = totalDrawnNow - amountInThisEvent;
                const isSecondCardDraw = drawnBeforeThisEvent < 2 && totalDrawnNow >= 2;
                return {
                    condition: () => isSecondCardDraw,
                    onTrue: AbilityHelper.immediateEffects.optional((context) => ({
                        title: 'Put the top card of your deck into your inkwell facedown and exerted?',
                        playerChoosingOptional: RelativePlayer.Self,
                        target: context.source.owner,
                        innerSystem: AbilityHelper.immediateEffects.inkCard((ctx) => ({
                            target: ctx.player.getTopCardOfDeck(),
                        })),
                    })),
                };
            }),
        });
    }
}
