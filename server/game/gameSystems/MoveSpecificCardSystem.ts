import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import { CardType, EventName, ZoneName } from '../core/Constants';
import { CardTargetSystem, type ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import * as Helpers from '../core/utils/Helpers';
import { ShuffleDeckSystem } from './ShuffleDeckSystem';

export interface IMoveSpecificCardProperties extends ICardTargetSystemProperties {
    switch?: boolean;
    switchTarget?: Card;
    shuffle?: boolean;
}

/**
 * System for moving specific cards to hand without triggering draw events.
 * This is used for effects that "put cards into your hand" rather than "draw cards".
 * Unlike DrawSpecificCardSystem, this uses EventName.OnCardMoved instead of EventName.OnCardsDrawn.
 */
export class MoveSpecificCardSystem<TContext extends AbilityContext = AbilityContext> extends CardTargetSystem<TContext, IMoveSpecificCardProperties> {
    public override readonly name = 'moveSpecific';
    public override readonly eventName = EventName.OnCardMoved;
    public override targetTypeFilter = [CardType.Character, CardType.Location, CardType.Item, CardType.Action, CardType.Song];

    protected override defaultProperties: IMoveSpecificCardProperties = {
        switch: false,
        switchTarget: null,
        shuffle: false
    };

    public eventHandler(event: any, additionalProperties: Partial<IMoveSpecificCardProperties> = {}): void {
        const context = event.context;
        const card = event.card;
        const properties = this.generatePropertiesFromContext(context, additionalProperties) as IMoveSpecificCardProperties;

        card.moveTo(ZoneName.Hand);

        const targets = Helpers.asArray(properties.target);
        const owner = targets[0]?.owner;
        const isLastOrOnlyMove = targets.length <= 1 || card === targets[targets.length - 1];
        if (owner && isLastOrOnlyMove) {
            if (targets.length === 1) {
                context.game.addMessage('{0} puts {1} into their hand', owner, card);
            } else {
                context.game.addMessage('{0} puts {1} cards into their hand', owner, targets.length);
            }
        }

        const target = properties.target;

        if (properties.shuffle && (Array.isArray(target) && (target.length === 0 || card === target[target.length - 1]))) {
            new ShuffleDeckSystem({}).generateEvent(context);
        }
    }

    public override getEffectMessage(context: TContext): [string, any[]] {
        const properties = this.generatePropertiesFromContext(context) as IMoveSpecificCardProperties;
        const target = properties.target;
        const count = Array.isArray(target) ? target.length : 1;
        const owner = Array.isArray(target) ? target[0].owner : target.owner;

        return [
            '{0} puts {1} into their hand',
            [owner, count === 1 ? 'a card' : `${count} cards`]
        ];
    }

    protected override addPropertiesToEvent(event: any, card: Card, context: TContext, additionalProperties?: Partial<IMoveSpecificCardProperties>): void {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        super.addPropertiesToEvent(event, card, context, additionalProperties);

        event.destination = ZoneName.Hand;
        event.shuffle = properties.shuffle;
    }
}
