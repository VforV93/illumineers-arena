import type { AbilityContext } from '../core/ability/AbilityContext';
import type { CardTypeFilter } from '../core/Constants';
import {
    CardType,
    MetaEventName
} from '../core/Constants';
import * as EnumHelpers from '../core/utils/EnumHelpers';
import { ShiftFlow } from '../core/shift/ShiftFlow';
import { CardTargetSystem, type ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import type { Card } from '../core/card/Card';
import type { GameEvent } from '../core/event/GameEvent';
import * as Contract from '../core/utils/Contract';
import * as Helpers from '../core/utils/Helpers';
import type { MsgArg } from '../core/chat/GameChat';

export interface IShiftLastingEffectProperties<TContext extends AbilityContext = AbilityContext> {
    condition?: (shift: any, context: TContext) => boolean;
    effect: any | any[];
}

export interface IShiftProperties<TContext extends AbilityContext = AbilityContext> extends ICardTargetSystemProperties {
    shiftingCharacter?: Card;
    shiftedCharacter?: Card;
    targetCondition?: (card: Card, context: TContext) => boolean;
    message?: string;
    messageArgs?: (context: TContext) => any | any[];
    entersExerted?: boolean;
}

/**
 * Manages the concrete steps of the shift process, emitting events at the appropriate stages.
 * Does not manage the exhaust cost. The shifting character must already be selected and set via the `shiftingCharacter` property.
 */
export class ShiftStepsSystem<TContext extends AbilityContext = AbilityContext> extends CardTargetSystem<TContext, IShiftProperties<TContext>> {
    public override readonly name = 'shift';
    public override readonly eventName = MetaEventName.ShiftSteps;
    protected override readonly targetTypeFilter: CardTypeFilter[] = [CardType.Character];
    protected override readonly defaultProperties: IShiftProperties<TContext> = {
        targetCondition: () => true
    };

    public constructor(propertiesOrPropertyFactory: IShiftProperties<TContext> | ((context?: TContext) => IShiftProperties<TContext>)) {
        super(propertiesOrPropertyFactory);
    }

    public eventHandler(event): void {
        const context: TContext = event.context;
        const target = event.target;
        const shiftingCharacter = event.shiftingCharacter;

        Contract.assertTrue(shiftingCharacter.isCharacter());
        // if (!shiftingCharacter.isInPlay()) {
        //     context.game.addMessage('The shift cannot proceed as the shifting card is no longer in play');
        //     return;
        // }
        if (Array.isArray(target)) {
            if (!target.some((card) => EnumHelpers.isPlay(card.zoneName))) {
                context.game.addMessage('The shift cannot proceed as no shifted cards remain in play');
                return;
            }
        } else if (!EnumHelpers.isPlay(target.zoneName)) {
            context.game.addMessage('The shift cannot proceed as the shifted card is no longer in play');
            return;
        }

        context.game.addMessage('{0} shifts {1} to {2}', shiftingCharacter.controller, shiftingCharacter, this.getTargetMessage(target, context));
        context.game.queueStep(new ShiftFlow(context, shiftingCharacter, target, event.entersExerted));
    }

    public override generatePropertiesFromContext(context: TContext, additionalProperties: Partial<IShiftProperties<TContext>> = {}) {
        const properties = super.generatePropertiesFromContext(context, additionalProperties);
        if (!properties.shiftingCharacter) {
            properties.shiftingCharacter = context.source;
        }
        return properties;
    }

    public override getEffectMessage(context: TContext): [string, MsgArg[]] {
        const properties = this.generatePropertiesFromContext(context);
        return [
            'shifts {0} to {1}',
            [properties.shiftingCharacter, this.getTargetMessage(properties.target, context)]
        ];
    }

    /** This method is checking whether cards are a valid target for a shift. */
    public override canAffectInternal(targetCard: Card, context: TContext, additionalProperties: Partial<IShiftProperties<TContext>> = {}): boolean {
        if (!targetCard.isCharacter()) {
            return false;
        }

        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        Contract.assertNotNullLike(properties.shiftingCharacter);
        Contract.assertTrue(properties.shiftingCharacter.isCharacter());

        // if (targetCard === properties.shiftingCharacter || targetCard.controller === properties.shiftingCharacter.controller) {
        //     return false; // cannot shift to yourself or your controller's cards
        // }

        if (!properties.shiftingCharacter.canShift(targetCard, context)) {
            return false;
        }

        const canShiftTarget = properties.targetCondition(targetCard, context) && EnumHelpers.isPlay(targetCard.zoneName);
        if (!canShiftTarget) {
            return false;
        }

        return super.canAffectInternal(targetCard, context);
    }

    public override queueGenerateEventGameSteps(events: GameEvent[], context: TContext, additionalProperties: Partial<IShiftProperties<TContext>> = {}): void {
        const { shiftingCharacter, target } = this.generatePropertiesFromContext(
            context,
            additionalProperties
        );

        const cards = Helpers.asArray(target).filter((card) => this.canAffect(card, context));
        if (cards.length < 1) {
            return;
        }
        Contract.assertTrue(cards.length === 1, 'Shift can only target one character');

        const event = this.createEvent(null, context, additionalProperties);
        this.updateEvent(event, cards[0], context, additionalProperties);
        events.push(event);
    }

    protected override addPropertiesToEvent(event, target: Card, context: TContext, additionalProperties: Partial<IShiftProperties<TContext>>): void {
        super.addPropertiesToEvent(event, target, context, additionalProperties);
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        Contract.assertTrue(properties.shiftingCharacter.isCharacter(), `Shifting card '${properties.shiftingCharacter.internalName}' is not a character`);

        event.target = target;
        event.shiftingCharacter = properties.shiftingCharacter;
        event.shiftedCharacter = target;
        event.entersExerted = properties.entersExerted;
    }

    public override checkEventCondition(event, additionalProperties: Partial<IShiftProperties<TContext>>): boolean {
        return this.canAffect(event.target, event.context, additionalProperties);
    }
}
