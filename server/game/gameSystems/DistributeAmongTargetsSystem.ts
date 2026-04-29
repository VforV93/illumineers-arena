import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import { BaseCardSelector } from '../core/cardSelector/BaseCardSelector';
import type { FormatMessage } from '../core/chat/GameChat';
import { CardType, KeywordName, RelativePlayer, TargetMode, type CardTypeFilter, type RelativePlayerFilter, type ZoneFilter } from '../core/Constants';
import * as EnumHelpers from '../core/utils/EnumHelpers';
import type { GameEvent } from '../core/event/GameEvent';
import type { DistributePromptType, IDistributeAmongTargetsPromptMapResults, IDistributeAmongTargetsPromptProperties } from '../core/gameSteps/PromptInterfaces';
import { CardTargetSystem, emitOnCardTargetEvent, type ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import * as CardSelectorFactory from '../core/cardSelector/CardSelectorFactory';
import * as Contract from '../core/utils/Contract';
import * as Helpers from '../core/utils/Helpers';
import type { DamageSystem } from './DamageSystem';
import type { HealSystem } from './HealSystem';
import type { InkCardsFromUnderSystem } from './DistributeInkSystem';


export interface IDistributeAmongTargetsSystemProperties<TContext extends AbilityContext = AbilityContext> extends ICardTargetSystemProperties {
    amountToDistribute: number | ((context: TContext) => number);

    /**
     * If true, the player can choose to target 0 cards with the ability.
     * This needs to be set for any card that says "choose among any number of units" in its effect text.
     */
    canChooseNoTargets: boolean;

    /** If true, the amount distributed can be less than `amountToDistribute` */
    canDistributeLess?: boolean;

    /** If true, the ability is removing damage from a character */
    isRemoving?: boolean;

    activePromptTitle?: string;
    player?: RelativePlayer;
    cardTypeFilter?: CardTypeFilter | CardTypeFilter[];
    controller?: RelativePlayerFilter;
    zoneFilter?: ZoneFilter | ZoneFilter[];
    cardCondition?: (card: Card, context: TContext) => boolean;
    selector?: BaseCardSelector<TContext>;
    maxTargets?: number;
    maxPerTarget?: number;
}


export abstract class DistributeAmongTargetsSystem<
    TContext extends AbilityContext = AbilityContext,
    TProperties extends IDistributeAmongTargetsSystemProperties<TContext> = IDistributeAmongTargetsSystemProperties<TContext>
> extends CardTargetSystem<TContext, TProperties> {
    protected override readonly targetTypeFilter = [CardType.Character];
    protected override defaultProperties: IDistributeAmongTargetsSystemProperties<TContext> = {
        amountToDistribute: null,
        cardCondition: () => true,
        canChooseNoTargets: null,
        canDistributeLess: this.canDistributeLessDefault(),
        maxTargets: null,
        maxPerTarget: null,
    };

    public abstract promptType: DistributePromptType;
    protected abstract canDistributeLessDefault(): boolean;
    protected abstract generateEffectSystem(target?: Card, amount?: number, properties?): DamageSystem | HealSystem | InkCardsFromUnderSystem;
    protected abstract getDistributedAmountFromEvent(event: any): number;
    protected abstract getDistributionType(amount: number): string | FormatMessage;

    protected getDistributionVerb(isRemoving: boolean): string {
        return isRemoving ? 'remove' : 'move';
    }

    public eventHandler(event): void {
        const context: TContext = event.context;
        event.totalDistributed =
            (event.individualEvents as GameEvent[])
                .flatMap((event) => event.resolvedEvents.filter((resolvedEvent) => resolvedEvent.name === event.name))
                .reduce((total, individualEvent) => total + this.getDistributedAmountFromEvent(individualEvent), 0);
        context.game.addMessage(this.getChatMessage(event.totalDistributed, event.isRemoving), ...this.getChatMessageArgs(event, context, event.additionalProperties));
    }

    protected getChatMessage(totalDistributed: number, isRemoving: boolean): string {
        if (totalDistributed === 0) {
            return `{0} doesn't ${this.getDistributionVerb(isRemoving)} any ${this.getDistributionType(0)} from {1}`;
        }
        return `{0} uses {1} to ${this.getDistributionVerb(isRemoving)} {2}`;
    }

    protected getChatMessageArgs(event: any, context: TContext, additionalProperties: Partial<TProperties>): any[] {
        const targets: FormatMessage[] = [];
        const individualEvents: any[] = event.individualEvents || [];
        for (const individualEvent of individualEvents.flatMap((event) => event.resolvedEvents.filter((resolvedEvent: GameEvent) => resolvedEvent.name === event.name))) {
            const amount = this.getDistributedAmountFromEvent(individualEvent);
            if (amount !== 0) {
                targets.push({
                    format: '{0} {1} from {2}',
                    args: [`${amount}`, this.getDistributionType(amount), individualEvent.card],
                });
            }
        }

        return [
            context.player,
            context.source,
            targets,
        ];
    }

    public override getEffectMessage(context: TContext, additionalProperties?: Partial<TProperties>): [string, any[]] {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        const amountToDistribute = Helpers.derive(properties.amountToDistribute, context);
        const isRemoving = properties.isRemoving || false;
        const distributionVerb = isRemoving ? 'remove' : 'move';
        const amountDescription = properties.canDistributeLess ? `up to ${amountToDistribute}` : `${amountToDistribute}`;

        if (properties.maxTargets && properties.maxTargets === 1) {
            const filterDescription = BaseCardSelector.cardTypeFilterDescription(properties.cardTypeFilter || [], false);
            const controllerDescriptor = properties.controller === RelativePlayer.Self ? 'a friendly' : properties.controller === RelativePlayer.Opponent ? 'an enemy' : filterDescription.article;
            return [
                `${distributionVerb} {0} {1} to {2} {3}`,
                [amountDescription, this.getDistributionType(amountToDistribute), controllerDescriptor, filterDescription.description],
            ];
        }

        const filterDescription = BaseCardSelector.cardTypeFilterDescription(properties.cardTypeFilter || [], true);
        const controllerDescriptor = properties.controller === RelativePlayer.Self ? 'friendly ' : properties.controller === RelativePlayer.Opponent ? 'enemy ' : '';

        return [
            `${distributionVerb} {0} {1} among {2}{3}`,
            [amountDescription, this.getDistributionType(amountToDistribute), controllerDescriptor, filterDescription.description],
        ];
    }

    public override queueGenerateEventGameSteps(events: GameEvent[], context: TContext, additionalProperties: Partial<TProperties> = {}): void {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        if (properties.player === RelativePlayer.Opponent && !context.player.opponent) {
            return;
        }
        const player = properties.player === RelativePlayer.Opponent ? context.player.opponent : context.player;
        const amountToDistribute = Helpers.derive(properties.amountToDistribute, context);

        if (amountToDistribute === 0) {
            return;
        }

        // When used with a target resolver or selectCard, restrict distribution to the selected cards only
        const hasTargetResolvers = context.ability?.targetResolvers && context.ability.targetResolvers.length > 0;
        const targetsFromSelectCard = (context as any).targetsFromSelectCard === true;
        let legalTargets: Card[];
        const distributeSystemChoosesTargets = !(hasTargetResolvers || targetsFromSelectCard);

        if ((hasTargetResolvers || targetsFromSelectCard) && properties.target != null) {
            const resolverTargets = Helpers.asArray(properties.target).filter(Boolean) as Card[];
            if (resolverTargets.length === 0) {
                return;
            }
            legalTargets = resolverTargets.filter((card) => properties.selector.canTarget(card, context));
        } else {
            if (!properties.selector.hasEnoughTargets(context)) {
                return;
            }
            legalTargets = properties.selector.getAllLegalTargets(context);
        }

        if (legalTargets.length === 0) {
            return;
        }

        // generate the meta-event for the entire distribution effect (CardTargetSystem.generateEvent expects single target; use first legal target as placeholder)
        const singleTargetProps: Partial<IDistributeAmongTargetsSystemProperties<TContext>> = { target: legalTargets[0] };
        const distributeEvent = this.generateEvent(context, singleTargetProps as Partial<TProperties>) as any;
        distributeEvent.individualEvents = [];
        distributeEvent.checkCondition = () => true;
        events.push(distributeEvent);

        // auto-select if there's only one legal target and the player isn't allowed to choose 0 targets
        if ((!properties.canChooseNoTargets && !context.ability.optional) && legalTargets.length === 1) {
            const perTargetAmount = properties.maxPerTarget != null
                ? Math.min(amountToDistribute, properties.maxPerTarget)
                : amountToDistribute;

            Contract.assertFalse(
                properties.maxPerTarget != null && !properties.canDistributeLess && amountToDistribute > properties.maxPerTarget,
                `Illegal distribution configuration: required distribution (${amountToDistribute}) exceeds maxPerTarget (${properties.maxPerTarget}) with only one legal target`
            );

            if (distributeSystemChoosesTargets) {
                emitOnCardTargetEvent(events, legalTargets[0], context, true);
            }
            events.push(this.generateEffectEvent(legalTargets[0], distributeEvent, context, perTargetAmount));
            return;
        }

        // build prompt with handler that will push damage / heal events into execution window on prompt resolution
        const promptProperties: IDistributeAmongTargetsPromptProperties = {
            type: this.promptType,
            legalTargets,
            canChooseNoTargets: properties.canChooseNoTargets || context.ability.optional,
            canDistributeLess: properties.canDistributeLess,
            maxTargets: properties.maxTargets,
            maxPerTarget: properties.maxPerTarget,
            source: context.source,
            amount: amountToDistribute,
            destinationName: this.getDestinationNameForPrompt(context, properties),
            resultsHandler: (results: IDistributeAmongTargetsPromptMapResults) =>
                results.valueDistribution.forEach((amount, card) => {
                    if (amount <= 0) {
                        return;
                    }
                    if (distributeSystemChoosesTargets) {
                        emitOnCardTargetEvent(events, card, context, true);
                    }
                    events.push(this.generateEffectEvent(card, distributeEvent, context, amount));
                })
        };

        context.game.promptDistributeAmongTargets(player, promptProperties);
    }

    /** Hook for subclasses to provide a fixed destination name shown in the prompt title. */
    protected getDestinationNameForPrompt(context: TContext, properties: TProperties): string | undefined {
        return undefined;
    }

    public override generatePropertiesFromContext(context: TContext, additionalProperties: Partial<TProperties> = {}) {
        const properties = super.generatePropertiesFromContext(context, additionalProperties);

        Contract.assertFalse(properties.canDistributeLess && !properties.canChooseNoTargets, 'Must set properties.canDistributeLess to true if properties.canChooseNoTargets is true');

        if (!properties.selector) {
            const effectSystem = this.generateEffectSystem(null, 1, properties);
            const cardCondition = (card: Card, context: TContext) => {
                // Ward keyword check: Opponents can't choose this character except to challenge
                const choosingPlayer = context.choosingPlayerOverride ||
                  (properties.player === RelativePlayer.Opponent ? context.player.opponent : context.player);
                if (
                    card.hasSomeKeyword(KeywordName.Ward) &&
                    EnumHelpers.isPlay(card.zoneName) &&
                    choosingPlayer === card.controller.opponent &&
                    !context.ability?.isAttackAction()
                ) {
                    return false;
                }
                return effectSystem.canAffect(card, context) && properties.cardCondition(card, context);
            };
            properties.selector = CardSelectorFactory.create(Object.assign({}, properties, { cardCondition, mode: TargetMode.Unlimited }));
        }
        return properties;
    }

    public override canAffectInternal(card: Card, context: TContext, additionalProperties: Partial<TProperties> = {}): boolean {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        return properties.selector.canTarget(card, context);
    }

    public override hasLegalTarget(context: TContext, additionalProperties: Partial<TProperties> = {}): boolean {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        // When used with a target resolver or selectCard, having selected 0 targets is legal if canChooseNoTargets
        const hasTargetResolvers = context.ability?.targetResolvers && context.ability.targetResolvers.length > 0;
        const targetsFromSelectCard = (context as any).targetsFromSelectCard === true;
        if ((hasTargetResolvers || targetsFromSelectCard) && properties.target != null) {
            const resolverTargets = Helpers.asArray(properties.target).filter(Boolean) as Card[];
            if (resolverTargets.length === 0) {
                return (properties.canChooseNoTargets || context.ability.optional) === true;
            }
            return resolverTargets.some((card) => this.canAffect(card, context, additionalProperties));
        }
        return properties.selector.hasEnoughTargets(context);
    }

    private generateEffectEvent(card: Card, distributeEvent: any, context: TContext, amount: number) {
        const properties = this.generatePropertiesFromContext(context);
        const effectSystem = this.generateEffectSystem(card, amount, properties);

        const individualEvent = effectSystem.generateEvent(context);
        individualEvent.order = distributeEvent.order - 1;
        distributeEvent.individualEvents.push(individualEvent);

        return individualEvent;
    }

    protected override addPropertiesToEvent(event, card: Card, context: TContext, additionalProperties: Partial<TProperties>): void {
        super.addPropertiesToEvent(event, card, context, additionalProperties);

        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        event.isRemoving = properties.isRemoving || false;
    }
}