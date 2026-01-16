import type { AbilityContext } from '../core/ability/AbilityContext';
import type { ICardWithExertProperty } from '../core/card/baseClasses/PlayableCard';
import type { Card } from '../core/card/Card';
import { AbilityRestriction, EventName, GameStateChangeRequired, RelativePlayer } from '../core/Constants';
import type { IExertSource } from '../IDamageOrDefeatSource';
import { ExertSourceType } from '../IDamageOrDefeatSource';
import type { IExertOrReadyProperties } from './ExertOrReadySystem';
import { ExertOrReadySystem } from './ExertOrReadySystem';
import * as EnumHelpers from '../core/utils/EnumHelpers';
import * as Helpers from '../core/utils/Helpers';
import * as ChatHelpers from '../core/chat/ChatHelpers';
import type { MsgArg } from '../core/chat/GameChat';

// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface IExertSystemProperties extends IExertOrReadyProperties {}

export class ExertSystem<TContext extends AbilityContext = AbilityContext> extends ExertOrReadySystem<TContext, IExertSystemProperties> {
    public override readonly name = 'exert';
    public override readonly eventName = EventName.OnCardExerted;
    public override readonly costDescription = 'exerting {0}';
    public override readonly effectDescription = 'exert {0}';

    public eventHandler(event): void {
        event.card.exert();
    }

    public override canAffectInternal(card: Card, context: TContext, additionalProperties: Partial<IExertSystemProperties> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        if (!super.canAffectInternal(card, context, additionalProperties, mustChangeGameState)) {
            return false;
        }

        const { isCost } = this.generatePropertiesFromContext(context);

        // can safely cast here b/c the type was checked in super.canAffectInternal
        if ((isCost || mustChangeGameState !== GameStateChangeRequired.None) && (card as ICardWithExertProperty).exerted) {
            return false;
        }

        if (card.hasRestriction(AbilityRestriction.Exert)) {
            return false;
        }

        return true;
    }

    public override addPropertiesToEvent(event, card: Card, context: TContext, additionalProperties?: Partial<IExertSystemProperties>) {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        super.addPropertiesToEvent(event, card, context, additionalProperties);

        const exertSource: IExertSource = {
            type: properties.isCost ? ExertSourceType.Cost : ExertSourceType.Ability,
            player: context.player
        };

        event.exertSource = exertSource;
    }

    public override getEffectMessage(context: TContext, additionalProperties: Partial<IExertSystemProperties> = {}): [string, MsgArg[]] {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        const targets = Helpers.asArray(properties.target);
        let target: MsgArg | MsgArg[] = this.getTargetMessage(targets, context);

        // If any of the targets are in a hidden zone, just show the count instead of listing all cards
        if (targets.some((target) => EnumHelpers.isHiddenFromOpponent(target.zoneName, RelativePlayer.Self))) {
            target = ChatHelpers.pluralize(targets.length, 'a card', 'cards');
        }

        return [`${ChatHelpers.verb(properties, 'exert', 'exerting')} {0}`, [target]];
    }
}
