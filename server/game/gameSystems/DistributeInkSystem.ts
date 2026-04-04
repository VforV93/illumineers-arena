import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';

import { MetaEventName, CardType, RelativePlayer } from '../core/Constants';
import { GameSystem, type IGameSystemProperties } from '../core/gameSystem/GameSystem';
import type { GameEvent } from '../core/event/GameEvent';
import { StatefulPromptType, type DistributePromptType } from '../core/gameSteps/PromptInterfaces';
import { BaseCardSelector } from '../core/cardSelector/BaseCardSelector';
import * as Helpers from '../core/utils/Helpers';
import { DistributeAmongTargetsSystem, type IDistributeAmongTargetsSystemProperties } from './DistributeAmongTargetsSystem';
import { InkCardSystem } from './InkCardSystem';
import type { ICardWithUnderZoneProperty } from '../core/card/propertyMixins/UnderZone';

export type IDistributeInkSystemProperties<TContext extends AbilityContext = AbilityContext> = IDistributeAmongTargetsSystemProperties<TContext>;

interface IInkCardsFromUnderProperties extends IGameSystemProperties {
    target: (Card & ICardWithUnderZoneProperty) | null;
    amount: number;
}

export class InkCardsFromUnderSystem<TContext extends AbilityContext = AbilityContext> extends GameSystem<TContext, IInkCardsFromUnderProperties> {
    public override readonly name = 'inkCardsFromUnder';
    public override readonly eventName = MetaEventName.DistributeInk;
    protected override defaultProperties: IInkCardsFromUnderProperties = { target: null, amount: 0 };

    protected override isTargetTypeValid(target: Card): target is Card & ICardWithUnderZoneProperty {
        return !!target?.isCard && this.hasUnderZone(target);
    }

    public override canAffectInternal(target: Card, context: TContext, additionalProperties: Partial<IInkCardsFromUnderProperties> = {}): boolean {
        if (!this.isTargetTypeValid(target)) {
            return false;
        }
        const hasCardsUnder = target.getCardsUnder().length > 0;
        if (!hasCardsUnder) {
            return false;
        }
        const { amount } = this.generatePropertiesFromContext(context, additionalProperties);
        return (amount ?? 0) >= 0;
    }

    public eventHandler(event: GameEvent): void {
        const inkEvent = event as GameEvent & {
            card: Card & Partial<ICardWithUnderZoneProperty>;
            amount?: number;
            cardsInked?: Card[];
            context: AbilityContext;
        };
        const host = inkEvent.card as Card & ICardWithUnderZoneProperty | undefined;
        const context = inkEvent.context;
        inkEvent.cardsInked = [];

        if (!host || !('getCardsUnder' in host) || typeof host.getCardsUnder !== 'function') {
            return;
        }

        const availableCards = host.getCardsUnder();
        if (availableCards.length === 0) {
            return;
        }

        const amountToInk = Math.min(inkEvent.amount ?? 0, availableCards.length);
        if (amountToInk <= 0) {
            return;
        }

        const cardsToInk = availableCards.slice(0, amountToInk);
        inkEvent.cardsInked = cardsToInk;

        const inkEvents = cardsToInk.map((card) => new InkCardSystem({ target: card }).generateEvent(context));
        context.game.openEventWindow(inkEvents);
    }

    protected override addPropertiesToEvent(event, target: Card | Card[], context: TContext, additionalProperties: Partial<IInkCardsFromUnderProperties>): void {
        super.addPropertiesToEvent(event, target, context, additionalProperties);
        const { amount } = this.generatePropertiesFromContext(context, additionalProperties);
        event.card = Array.isArray(target) ? target[0] : target;
        event.amount = Math.max(0, Math.floor(amount ?? 0));
    }

    private hasUnderZone(card: Card): card is Card & ICardWithUnderZoneProperty {
        return 'getCardsUnder' in card && typeof (card as Card & Partial<ICardWithUnderZoneProperty>).getCardsUnder === 'function';
    }
}

/**
 * System for distributing cards under characters / locations into the inkwell.
 * Uses the standard distribute-among-targets flow to allow the player to choose how many cards to ink from each target.
 */
export class DistributeInkSystem<TContext extends AbilityContext = AbilityContext> extends DistributeAmongTargetsSystem<TContext> {
    public override readonly eventName = MetaEventName.DistributeInk;
    public override readonly name = 'distributeInk';
    public override promptType: DistributePromptType = StatefulPromptType.DistributeInk;
    protected override readonly targetTypeFilter = [CardType.Character, CardType.Location];

    protected override generateEffectSystem(target: Card = null, amount = 1): InkCardsFromUnderSystem {
        return new InkCardsFromUnderSystem({ target: target as (Card & ICardWithUnderZoneProperty) | null, amount });
    }

    protected override canDistributeLessDefault(): boolean {
        return true;
    }

    protected override getDistributedAmountFromEvent(event: GameEvent): number {
        const cardsInked = (event as GameEvent & { cardsInked?: Card[] | number }).cardsInked;
        if (Array.isArray(cardsInked)) {
            return cardsInked.length;
        }
        return cardsInked ?? 0;
    }

    protected override getDistributionType(amount: number): string {
        return amount === 1 ? 'card' : 'cards';
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    protected override getChatMessage(totalDistributed: number, _isRemoving: boolean): string {
        if (totalDistributed === 0) {
            return '{0} doesn\'t move any cards into the inkwell from {1}';
        }
        return '{0} uses {1} to move {2} into the inkwell';
    }

    public override getEffectMessage(context: TContext, additionalProperties?: Partial<IDistributeAmongTargetsSystemProperties<TContext>>): [string, any[]] {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        const amountToDistribute = Helpers.derive(properties.amountToDistribute, context);
        const amountDescription = properties.canDistributeLess ? `up to ${amountToDistribute}` : `${amountToDistribute}`;
        const unit = this.getDistributionType(amountToDistribute);

        if (properties.maxTargets && properties.maxTargets === 1) {
            const filterDescription = BaseCardSelector.cardTypeFilterDescription(properties.cardTypeFilter || [], false);
            const controllerDescriptor = properties.controller === RelativePlayer.Self ? 'a friendly' : properties.controller === RelativePlayer.Opponent ? 'an enemy' : filterDescription.article;
            return [
                'move {0} {1} from {2} {3} into the inkwell',
                [amountDescription, unit, controllerDescriptor, filterDescription.description],
            ];
        }

        const filterDescription = BaseCardSelector.cardTypeFilterDescription(properties.cardTypeFilter || [], true);
        const controllerDescriptor = properties.controller === RelativePlayer.Self ? 'friendly ' : properties.controller === RelativePlayer.Opponent ? 'enemy ' : '';
        return [
            'move {0} {1} from {2}{3} into the inkwell',
            [amountDescription, unit, controllerDescriptor, filterDescription.description],
        ];
    }
}
