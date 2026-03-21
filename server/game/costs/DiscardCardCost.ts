import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import type { ICost, ICostResult } from '../core/cost/ICost';
import { GameEvent } from '../core/event/GameEvent';
import { DiscardCardsFromHandSystem, type IDiscardCardsFromHandProperties } from '../gameSystems/DiscardCardsFromHandSystem';
import type { InkCost } from './InkCost';
import * as Contract from '../core/utils/Contract.js';
import { EventName, WildcardCardType } from '../core/Constants';


export class DiscardCardCost<TCard extends Card = Card> implements ICost<AbilityContext<TCard>> {
    public readonly discardCardProperties: IDiscardCardsFromHandProperties;
    public discardCardsFromHands: DiscardCardsFromHandSystem;

    public static defaultProperties: IDiscardCardsFromHandProperties = {
        amount: 1,
        random: false,
        cardTypeFilter: WildcardCardType.Any,
        cardCondition: () => true,
        cannotBeCancelled: false,
        optional: true
    };

    public constructor(discardCardProperties?: IDiscardCardsFromHandProperties) {
        this.discardCardProperties = discardCardProperties;
        this.discardCardsFromHands = new DiscardCardsFromHandSystem(this.discardCardProperties);
    }

    public canPay(context: AbilityContext<TCard>): boolean {
        return this.discardCardsFromHands.canAffectInternal(context.source.controller, context, this.discardCardProperties);
    }

    // activePromptTitle?: string;
    // selectCardName?(player: Player, cardName: string, context: AbilityContext<TCard>): boolean {
    //     throw new Error('Method not implemented.');
    // }

    // promptsPlayer?: boolean;
    // isPlayCost?: boolean;
    // canIgnoreForTargeting?: boolean;
    // getActionName?(context: AbilityContext<TCard>): string {
    //     throw new Error('Method not implemented.');
    // }

    public getCostMessage(context: AbilityContext<TCard>): [string, any[]] {
        throw new Error('Method not implemented.');
    }

    // hasTargetsChosenByInitiatingPlayer?(context: AbilityContext<TCard>): boolean {
    //     throw new Error('Method not implemented.');
    // }

    public queueGameStepsForAdjustmentsAndPayment(events: GameEvent[], context: AbilityContext<TCard>, result: ICostResult): void {
        Contract.assertNotNullLike(result);

        context.game.queueSimpleStep(() => {
            if (!result.cancelled) {
                events.push(this.getDiscardCardEvent(context));
            }
        }, `generate discard action event for ${context.source.internalName}`);


        // if (!result.cancelled) {
        //     this.discardCardsFromHands.queueGenerateEventGameSteps(events, context, this.discardCardProperties);
        // }
    }

    protected getDiscardCardEvent(context: AbilityContext<TCard>): GameEvent {
        return new GameEvent(EventName.OnCardsDiscardedFromHand, context, {}, (event) => {
            const discardCardsFromHands = new DiscardCardsFromHandSystem(this.discardCardProperties);
            discardCardsFromHands.queueGenerateEventGameSteps([event], context, this.discardCardProperties);
            // event.cancelled = true;
        });
    }
    // payEvents?(context: AbilityContext<TCard>): GameEvent[] {
    //     throw new Error('Method not implemented.');
    // }

    // pay?(context: AbilityContext<TCard>): void {
    //     throw new Error('Method not implemented.');
    // }

    public isInkCost(): this is InkCost {
        return false;
    }
}