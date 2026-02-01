import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import type { ICardWithUnderZoneProperty } from '../core/card/propertyMixins/UnderZone';
import type { MsgArg } from '../core/chat/GameChat';
import { EventName } from '../core/Constants';
import { GameEvent } from '../core/event/GameEvent';
import { GameSystem as GameSystemBase } from '../core/gameSystem/GameSystem';
import type { IGameSystemProperties } from '../core/gameSystem/GameSystem';
import * as Helpers from '../core/utils/Helpers';

export interface IPutSpecificCardsUnderProperties extends IGameSystemProperties {
    target?: ICardWithUnderZoneProperty;
    cards?: Card[];
}

type PropsFactory<Props, TContext extends AbilityContext = AbilityContext> = Props | ((context: TContext) => Props);

/**
 * Puts a list of specific cards (e.g. from lastKnownInformation.cardsUnder) under a target character or location.
 * Used for effects like "When this character is banished in a challenge, you may put all cards that were under him under another chosen character or location."
 */
export class PutSpecificCardsUnderSystem<TContext extends AbilityContext = AbilityContext> extends GameSystemBase<TContext, IPutSpecificCardsUnderProperties> {
    public override readonly name = 'putSpecificCardsUnder';
    public override readonly eventName = EventName.OnPutCardUnder;
    public override readonly costDescription = 'putting cards under {0}';
    public override readonly effectDescription = 'put cards under {0}';

    /**
     * Keep the same event shape as {@link PutCardUnderSystem}:
     * - event.card: the host card that will receive cards under it
     * - event.cardToPutUnder: the specific card being placed under the host
     */
    public override eventHandler(event: GameEvent & { card: ICardWithUnderZoneProperty; cardToPutUnder: Card }): void {
        event.cardToPutUnder.addCardUnder(event.card);
    }

    public override getEffectMessage(context: TContext): [string, MsgArg[]] {
        const { target } = this.generatePropertiesFromContext(context);
        const resolvedTarget = Helpers.asArray(target)[0] as ICardWithUnderZoneProperty | undefined;
        return ['put cards under {0}', [resolvedTarget]];
    }

    protected override targets(context: TContext, additionalProperties: Partial<IPutSpecificCardsUnderProperties> = {}): Card[] {
        const { target } = this.generatePropertiesFromContext(context, additionalProperties);
        const resolvedTarget = Helpers.asArray(target)[0] as ICardWithUnderZoneProperty | undefined;
        return resolvedTarget ? [resolvedTarget] : [];
    }

    protected override isTargetTypeValid(target: unknown): boolean {
        if (!target || typeof (target as ICardWithUnderZoneProperty).putCardUnder !== 'function') {
            return false;
        }
        return true;
    }

    public override queueGenerateEventGameSteps(events: GameEvent[], context: TContext, additionalProperties: Partial<IPutSpecificCardsUnderProperties> = {}): void {
        const { target, cards } = this.generatePropertiesFromContext(context, additionalProperties);
        const resolvedTarget = Helpers.asArray(target)[0] as ICardWithUnderZoneProperty | undefined;
        if (!resolvedTarget || !cards?.length) {
            return;
        }
        for (const card of cards) {
            const event = new GameEvent(this.eventName, context, { card: resolvedTarget, cardToPutUnder: card });
            event.setHandler((e: GameEvent & { card: ICardWithUnderZoneProperty; cardToPutUnder: Card }) => this.eventHandler(e));
            events.push(event);
        }
    }

    public override hasLegalTarget(context: TContext, additionalProperties: Partial<IPutSpecificCardsUnderProperties> = {}): boolean {
        const { target, cards } = this.generatePropertiesFromContext(context, additionalProperties);
        const resolvedTarget = Helpers.asArray(target)[0] as ICardWithUnderZoneProperty | undefined;
        return Boolean(resolvedTarget && Helpers.asArray(cards).length > 0);
    }
}
