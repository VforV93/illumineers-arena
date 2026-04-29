import type { Card } from '../core/card/Card';
import { AbilityResolver } from '../core/gameSteps/AbilityResolver';
import type { ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import { CardTargetSystem } from '../core/gameSystem/CardTargetSystem';
import type { AbilityContext } from '../core/ability/AbilityContext';
import * as Contract from '../core/utils/Contract';
import * as EnumHelpers from '../core/utils/EnumHelpers';
import * as Helpers from '../core/utils/Helpers';
import { CardType, MetaEventName, PlayType, RelativePlayer, WildcardCardType } from '../core/Constants';
import type { MoveZoneDestination } from '../core/Constants';
import type { PlayCardAction } from '../core/ability/PlayCardAction';
import { TriggerHandlingMode } from '../core/event/EventWindow';
import type { ICostAdjusterProperties } from '../core/cost/CostAdjuster';
import * as CostAdjusterFactory from '../core/cost/CostAdjusterFactory';
import { PromptType } from '../core/gameSteps/PromptInterfaces';

export interface IPlayCardProperties extends ICardTargetSystemProperties {
    ignoredRequirements?: string[];

    /** By default, the system will inherit the `optional` property from the activating ability. Use this to override the behavior. */
    optional?: boolean;
    entersExerted?: boolean;
    playType?: PlayType;

    /** This should be used to specify a card-type play restriction (i.e. Sneak Attack or Fine Addition) */
    playAsType: WildcardCardType.Any | CardType.Character | CardType.Song | CardType.Location | CardType.Action | CardType.Item;
    adjustCost?: ICostAdjusterProperties;
    nested?: boolean;
    canPlayFromAnyZone?: boolean;

    /** Override which player is considered to be playing the card */
    playerOverride?: RelativePlayer;

    /** For action/song plays: move the card here instead of discard after resolution (e.g. DeckZoneDestination.DeckBottom) */
    destinationAfterPlay?: MoveZoneDestination;
    // TODO: implement a "nested" property that controls whether triggered abilities triggered by playing the card resolve after that card play or after the whole ability
}

// TODO: implement playing with smuggle and from non-standard zones(discard(e.g. Palpatine's Return), top of deck(e.g. Ezra Bridger), etc.) as part of abilities with another function(s)
/**
 * This system is a helper for playing cards from abilities (see {@link GameSystemLibrary.playCard}).
 */
export class PlayCardSystem<TContext extends AbilityContext = AbilityContext> extends CardTargetSystem<TContext, IPlayCardProperties> {
    public override readonly name = 'playCard';
    public override readonly eventName = MetaEventName.PlayCard;
    protected override readonly targetTypeFilter = [CardType.Character, CardType.Location, CardType.Action, CardType.Song, CardType.Item];
    public override effectDescription = 'play {0}';
    protected override readonly defaultProperties: IPlayCardProperties = {
        ignoredRequirements: ['phase'],
        optional: false,
        entersExerted: false,
        playType: PlayType.PlayFromHand,
        playAsType: WildcardCardType.Any,
        nested: false,
        canPlayFromAnyZone: false,
    };

    public eventHandler(event): void {
        const availablePlayCardAbilities = event.playCardAbilities as PlayCardAction[];

        if (availablePlayCardAbilities.length === 1) {
            this.resolvePlayCardAbility(availablePlayCardAbilities[0], event);
        } else if (availablePlayCardAbilities.length > 1) {
            event.context.game.promptWithHandlerMenu(event.context.player, {
                activePromptTitle: `Choose an option for playing ${event.card.titleAndSubtitle}`,
                promptType: PromptType.ChooseModal,
                source: event.card,
                choices: availablePlayCardAbilities.map((action) => action.title),
                handlers: availablePlayCardAbilities.map((action) => (() => this.resolvePlayCardAbility(action, event)))
            });
        } else {
            Contract.fail(`No legal play card abilities found for card ${event.card.internalName}`);
        }
    }

    public override getEffectMessage(context: TContext, additionalProperties: Partial<IPlayCardProperties> = {}): [string, any[]] {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        // No target means the wrapping selector resolved with "Choose nothing" — skip the chat line.
        const targets = Helpers.asArray(properties.target).filter(Boolean);
        if (targets.length === 0) {
            return ['', []];
        }
        if (properties.playType === PlayType.PlayFromHandOrShift) {
            return ['play or shift {0}', [this.getTargetMessage(properties.target, context)]];
        }
        return super.getEffectMessage(context, additionalProperties);
    }

    private resolvePlayCardAbility(ability: PlayCardAction, event: any) {
        const newContext = ability.createContext(event.player);

        event.context.game.queueStep(new AbilityResolver(event.context.game, newContext, event.optional, false, null, event.ignoredRequirements));
    }

    protected override addPropertiesToEvent(event, target, context: TContext, additionalProperties: Partial<IPlayCardProperties> = {}): void {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        super.addPropertiesToEvent(event, target, context, additionalProperties);

        if (properties.playerOverride != null) {
            event.player = properties.playerOverride === RelativePlayer.Opponent ? context.player.opponent : context.player;
        } else {
            event.player = context.player;
        }
        event.playCardAbilities = this.generateLegalPlayCardAbilities(target, properties, context);
        event.optional = properties.optional ?? context.ability.optional;
        event.ignoredRequirements = properties.ignoredRequirements ?? [];
    }

    public override canAffectInternal(card: Card, context: TContext, additionalProperties: Partial<IPlayCardProperties> = {}): boolean {
        if (!card.isPlayable()) {
            return false;
        }

        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        if (properties.playAsType != null) {
            if (!EnumHelpers.cardTypeMatches(card.type, properties.playAsType)) {
                return false;
            }
        }

        if (!super.canAffectInternal(card, context)) {
            return false;
        }

        return this.generateLegalPlayCardAbilities(card, properties, context).length > 0;
    }

    private makeCostAdjuster(properties: ICostAdjusterProperties | null, context: TContext) {
        return properties ? CostAdjusterFactory.create(context.game, context.source, properties) : null;
    }

    /**
     * Generate a play card ability for the specified card.
     */
    private generateLegalPlayCardAbilities(card: Card, properties: IPlayCardProperties, context: TContext) {
        Contract.assertTrue(card.isPlayable());

        const overrideProperties = this.buildPlayActionProperties(card, properties, context);
        const actingPlayer = properties.playerOverride === RelativePlayer.Opponent ? context.player.opponent : context.player;

        let availableCardPlayActions: PlayCardAction[];
        if (properties.playType === PlayType.PlayFromOutOfPlay) {
            availableCardPlayActions = card.getPlayCardFromOutOfPlayActions(overrideProperties);
        } else if (properties.playType === PlayType.PlayFromOutOfPlayShift) {
            availableCardPlayActions = card.getPlayCardFromOutOfPlayShiftActions(overrideProperties);
        } else if (properties.playType === PlayType.PlayFromHandOrShift) {
            // Collect both normal hand play actions (incl. shift from hand) and shift from out-of-play.
            // canAffect / meetsRequirements will naturally exclude illegal zone combinations.
            availableCardPlayActions = [
                ...card.getPlayCardActions(overrideProperties),
                ...card.getPlayCardFromOutOfPlayShiftActions(overrideProperties),
            ];
        } else {
            availableCardPlayActions = card.getPlayCardActions(overrideProperties);
        }

        // filter out actions that don't match the expected playType or aren't legal in the current play context (e.g. can't be paid for)
        return availableCardPlayActions.filter((action) => {
            const newContext = action.createContext(actingPlayer);
            return this.checkActionPlayType(properties.playType, action.playType) && this.checkActionPlayAsType(card, action.playType, properties.playAsType, action) &&
              action.meetsRequirements(newContext, properties.ignoredRequirements) === '';
        });
    }

    private checkActionPlayType(playType: PlayType, actionPlayType: PlayType): boolean {
        if (playType === actionPlayType) {
            return true;
        }
        if (playType === PlayType.PlayFromHandOrShift) {
            return actionPlayType === PlayType.PlayFromHand ||
              actionPlayType === PlayType.PlayFromHandShift ||
              actionPlayType === PlayType.PlayFromOutOfPlayShift;
        }
        return false;
    }

    private checkActionPlayAsType(card: Card, playType: PlayType, playAsType: WildcardCardType.Any | CardType.Character | CardType.Song | CardType.Location | CardType.Action | CardType.Item | null, action: PlayCardAction): boolean {
        if (playAsType == null || playAsType === WildcardCardType.Any) {
            return true;
        }
        if (EnumHelpers.cardTypeMatches(action.getCardTypeWhenInPlay(card, playType), playAsType)) {
            return true;
        }
        return false;
    }

    private buildPlayActionProperties(card: Card, properties: IPlayCardProperties, context: TContext, action: PlayCardAction = null) {
        let costAdjusters = Helpers.asArray(this.makeCostAdjuster(properties.adjustCost, context));
        if (action) {
            costAdjusters = costAdjusters.concat(action.costAdjusters);
        }

        return {
            card,
            playType: properties.playType,
            playAsType: properties.playAsType,
            triggerHandlingMode: properties.nested ? TriggerHandlingMode.ResolvesTriggers : TriggerHandlingMode.PassesTriggersToParentWindow,
            costAdjusters,
            entersExerted: properties.entersExerted,
            canPlayFromAnyZone: properties.canPlayFromAnyZone,
            destinationAfterPlay: properties.destinationAfterPlay,
        };
    }
}
