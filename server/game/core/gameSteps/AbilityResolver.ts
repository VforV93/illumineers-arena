import { BaseStepWithPipeline } from './BaseStepWithPipeline.js';
import { SimpleStep } from './SimpleStep.js';
import { ZoneName, Stage, EventName, RelativePlayer, GameErrorSeverity } from '../Constants.js';
import { GameEvent } from '../event/GameEvent.js';
import type Game from '../Game.js';
import type { AbilityContext } from '../ability/AbilityContext.js';
import type { ITargetResult } from '../ability/abilityTargets/TargetResolver.js';
import type { ICost, ICostResult } from '../cost/ICost.js';
import * as Helpers from '../utils/Helpers.js';
import type { Player } from '../Player';
import { PromptType } from './PromptInterfaces.js';

export interface IPassAbilityHandler {
    buttonText: string;
    arg: string;
    hasBeenShown: boolean;
    playerChoosing: Player;
    handler: () => void;
}

export class AbilityResolver extends BaseStepWithPipeline {
    public context: AbilityContext;
    public resolutionCommitted: boolean;
    public canCancel: boolean;
    public cancelled: boolean;

    private events: GameEvent[];
    private targetResults: ITargetResult;
    private costResults: ICostResult;
    private earlyTargetingOverride?: ITargetResult;
    private ignoredRequirements: string[];
    private currentAbilityResolver: AbilityResolver | null;
    private passButtonText: string;
    private passAbilityHandler?: IPassAbilityHandler;

    public constructor(game: Game, context: AbilityContext, optional = false, canCancel?: boolean, earlyTargetingOverride?: ITargetResult, ignoredRequirements: string[] = []) {
        super(game);

        this.context = context;
        this.events = [];
        this.targetResults = {};
        this.costResults = this.getCostResults();
        this.earlyTargetingOverride = earlyTargetingOverride;
        this.ignoredRequirements = ignoredRequirements;
        this.initialise();

        /** Indicates that we should skip all remaining ability resolution steps */
        this.cancelled = false;

        /**
         * Indicates to the calling pipeline that this ability is done resolving.
         * Otherwise, repeat ability resolution (e.g. if the user clicked "cancel" halfway through)
         */
        this.resolutionCommitted = false;

        // if canCancel is not provided, we default to true if there is no previous ability resolver
        // this prevents us from trying to cancel an "inner" ability while the outer one still resolves
        // TODO: fix this flow so cancelling is more flexible
        this.canCancel = canCancel ?? game.currentAbilityResolver == null;

        this.currentAbilityResolver = game.currentAbilityResolver;
        game.currentAbilityResolver = this;

        // this is used when a triggered ability is marked optional to ensure that a "Pass" button
        // appears at the appropriate times during the prompt flow for that ability
        // TODO: add interface for this in Interfaces.ts when we convert to TS
        if (this.context.ability.optionalButtonTextOverride) {
            this.passButtonText = this.context.ability.optionalButtonTextOverride;
        } else {
            this.passButtonText = this.context.ability.isAttackAction() ? 'Pass attack' : 'Pass';
        }

        this.passAbilityHandler = (!!this.context.ability.optional || optional) ? {
            buttonText: this.passButtonText,
            arg: 'passAbility',
            hasBeenShown: false,
            playerChoosing: (this.context.ability.playerChoosingOptional ?? RelativePlayer.Self) === RelativePlayer.Self
                ? this.context.player
                : this.context.player.opponent,
            handler: () => {
                this.cancelled = true;
                this.resolutionCommitted = true;
            }
        } : null;
    }

    private initialise() {
        this.pipeline.initialise([
            // new SimpleStep(this.game, () => this.createSnapshot()),
            new SimpleStep(this.game, () => this.checkAbility(), 'checkAbility'),
            new SimpleStep(this.game, () => this.resolveEarlyTargets(), 'resolveEarlyTargets'),
            new SimpleStep(this.game, () => this.checkForCancelOrPass(), 'checkForCancelOrPass'),
            new SimpleStep(this.game, () => this.openInitiateAbilityEventWindow(), 'openInitiateAbilityEventWindow'),
            new SimpleStep(this.game, () => this.resetGameAbilityResolver(), 'resetGameAbilityResolver')
        ]);
    }

    private checkAbility() {
        if (this.cancelled) {
            return;
        }

        this.context.stage = Stage.PreTarget;

        if (this.context.ability.meetsRequirements(this.context, this.ignoredRequirements, true) !== '') {
            this.cancelled = true;
            this.resolutionCommitted = true;
            return;
        }

        // if the opponent is choosing whether or not to pass, show that prompt at this stage before any targeting / costs happen
        if (this.passAbilityHandler?.playerChoosing !== this.context.player) {
            this.checkForPass();
        }
    }

    private resolveEarlyTargets() {
        if (this.cancelled) {
            return;
        }

        if (this.earlyTargetingOverride) {
            this.targetResults = this.earlyTargetingOverride;
            return;
        }

        // Skip early targeting when the opponent picks targets — that selection should land in
        // `resolveTargets` AFTER costs are paid (otherwise the opponent sees what's possible
        // before knowing the player committed). Mirrors forceteki AbilityResolver.
        if (
            !this.context.ability.cannotTargetFirst &&
            !this.context.ability.hasTargetsChosenByPlayer(this.context, this.context.player.opponent)
        ) {
            // if the opponent is the one choosing whether to pass or not, we don't include the pass handler in the target resolver
            const passAbilityHandler = this.passAbilityHandler?.playerChoosing === this.context.player ? this.passAbilityHandler : null;

            this.targetResults = this.context.ability.resolveEarlyTargets(this.context, passAbilityHandler, this.canCancel);
        }
    }

    private checkForCancelOrPass() {
        if (this.cancelled) {
            return;
        }

        this.checkTargetResultCancelState();

        if (!this.cancelled && this.passAbilityHandler && !this.passAbilityHandler.hasBeenShown) {
            this.checkForPass();
        }
    }

    // TODO: figure out our story for snapshots
    // createSnapshot() {
    //     if([CardType.Unit, CardType.Base, CardType.Leader, CardType.Upgrade].includes(this.context.source.getType())) {
    //         this.context.cardStateWhenInitiated = this.context.source.createSnapshot();
    //     }
    // }

    private openInitiateAbilityEventWindow() {
        if (this.cancelled) {
            this.checkResolveIfYouDoNot();
            return;
        }
        let eventName = EventName.OnAbilityResolverInitiated;
        let eventProps = {};
        if (this.context.ability.isCardAbility()) {
            eventName = EventName.OnCardAbilityInitiated;
            eventProps = {
                card: this.context.source,
                ability: this.context.ability
            };
            if (this.context.ability.isActivatedAbility()) {
                this.events.push(new GameEvent(EventName.OnCardAbilityTriggered, this.context, {
                    player: this.context.player,
                    card: this.context.source
                }));
            }
            if (this.context.ability.abilityIdentifier?.includes('_keyword_boost_')) {
                this.events.push(new GameEvent(EventName.OnBoostAbilityInitiated, this.context, {
                    player: this.context.player,
                    card: this.context.source,
                    ability: this.context.ability
                }));
            }
        }
        this.events.push(new GameEvent(eventName, this.context, eventProps, () => this.queueInitiateAbilitySteps()));
        this.game.openEventWindow(this.events, this.context.ability.triggerHandlingMode);
    }

    // if there is a `then` or `if you do not` clause on this ability, we need to resolve the
    // sub-ability when the main ability is cancelled but resolution was committed. Forceteki
    // covers both clauses; missing `then` here would silently drop a `then` continuation when
    // its first step cancelled.
    private checkResolveIfYouDoNot() {
        if (!this.cancelled || !this.resolutionCommitted) {
            return;
        }

        if (
            this.context.ability.isCardAbilityStep() &&
            (this.context.ability.properties?.ifYouDoNot || this.context.ability.properties?.then)
        ) {
            const subAbilityStepContext = this.context.ability.getSubAbilityStepContext(this.context);
            if (subAbilityStepContext) {
                this.game.resolveAbility(subAbilityStepContext);
            }
        }
    }

    private queueInitiateAbilitySteps() {
        this.game.queueSimpleStep(() => this.resolveCosts(), 'resolveCosts');
        this.game.queueSimpleStep(() => this.payCosts(), 'payCosts');
        this.game.queueSimpleStep(() => this.resolveTargets(), 'resolveTargets');
        this.game.queueSimpleStep(() => this.checkForCancel(), 'checkForCancel');
        this.game.queueSimpleStep(() => this.executeHandler(), 'executeHandler');
    }

    private checkForCancel() {
        if (this.cancelled) {
            return;
        }

        this.checkTargetResultCancelState();
    }

    private checkTargetResultCancelState() {
        this.cancelled = this.targetResults.cancelled;

        if (
            !this.cancelled &&
            this.targetResults.hasEffectiveTargets === false &&
            this.context.ability.getCosts(this.context).length === 0
        ) {
            this.cancelled = true;
            this.resolutionCommitted = true;
        }
    }

    private getCostResults(): ICostResult {
        return {
            cancelled: false,
            canCancel: this.canCancel,
            playCosts: true,
            triggerCosts: true
        };
    }

    private checkForPass() {
        if (this.cancelled) {
            return;
        } else if (this.costResults.cancelled) {
            this.cancelled = true;
            return;
        }

        if (this.passAbilityHandler && !this.passAbilityHandler.hasBeenShown) {
            this.passAbilityHandler.hasBeenShown = true;
            this.game.promptWithHandlerMenu(this.passAbilityHandler.playerChoosing, {
                activePromptTitle: this.getAbilityPromptTitle(this.context),
                waitingPromptTitle: `Waiting for opponent to resolve ${this.context.source.titleAndSubtitle} triggered ability`,
                promptType: PromptType.ChooseModal,
                gameObject: this.context.source.uuid,
                choices: ['Trigger', this.passAbilityHandler.buttonText],
                handlers: [
                    () => undefined,
                    () => {
                        this.passAbilityHandler.handler();
                    }
                ]
            });
        }
    }

    private getAbilityPromptTitle(context) {
        if (context.overrideTitle) {
            return context.overrideTitle;
        }
        return context.ability.title;
    }

    /**
     * Evaluate pass for all costs.
     * Runs `cost.resolve()` on each cost to check affordability and populate
     * adjuster context (e.g. `costAdjustments` for InkCost). If any cost
     * cancels, the entire ability is cancelled before any payment commits.
     */
    // TODO: add passHandler support here
    private resolveCosts() {
        if (this.cancelled) {
            return;
        }
        this.costResults.canCancel = this.canCancel;
        this.context.stage = Stage.Cost;

        const abilityCosts = this.context.ability.getCosts(this.context, this.costResults.playCosts, this.costResults.triggerCosts);
        for (const cost of abilityCosts) {
            if (cost.resolve) {
                cost.resolve(this.context, this.costResults);

                if (this.costResults.cancelled) {
                    this.cancelled = true;
                    return;
                }
            }
        }
    }

    /**
     * Trigger (apply) pass for all costs, with interactive cost reordering.
     * MetaActionCosts (e.g. "defeat a card") are prioritised so the player
     * can cancel before non-interactive costs (ink) are committed.
     * Each cost gets its own event window.
     */
    private payCosts() {
        if (this.cancelled) {
            return;
        }

        const abilityCosts = this.context.ability.getCosts(this.context, this.costResults.playCosts, this.costResults.triggerCosts);

        // Prioritize interactive costs (MetaActionCost) so the player can cancel before ink is exerted
        const { trueAra: metaActionCosts, falseAra: otherCosts } = Helpers.splitArray(
            abilityCosts,
            (cost) => !!cost.isMetaActionCost?.()
        );
        const orderedCosts = metaActionCosts.concat(otherCosts);

        // Mark the resolving player as having resolved an ability this timepoint. Used by the
        // snapshot machinery's confirmation logic so that opponent rollbacks following an ability
        // resolution require explicit confirmation when undoMode is Request.
        this.context.player.hasResolvedAbilityThisTimepoint = true;

        for (const cost of orderedCosts) {
            this.game.queueSimpleStep(
                () => this.queueGameStepsForCost(cost),
                `queue cost '${cost.constructor.name}'`
            );
        }

        this.game.queueSimpleStep(() => {
            if (!this.cancelled && !this.costResults.cancelled) {
                this.resolutionCommitted = true;
            }
        }, 'mark resolution committed');
    }

    /**
     * Queues the trigger pass for a single cost, then a check step that opens
     * a per-cost event window. Matches the forceteki per-cost payment pattern.
     */
    private queueGameStepsForCost(cost: ICost) {
        if (this.cancelled) {
            return;
        }

        const costEvents: GameEvent[] = [];
        cost.queueGameStepsForAdjustmentsAndPayment(costEvents, this.context, this.costResults);

        this.game.queueSimpleStep(() => {
            if (this.costResults.cancelled) {
                if (this.resolutionCommitted) {
                    this.game.addMessage('{0} attempted to use {1}, but did not successfully pay the required costs', this.context.player, this.context.source);
                }
                this.cancelled = true;
                return;
            }

            if (costEvents.length > 0) {
                this.costResults.canCancel = false;
                this.resolutionCommitted = true;
                this.game.openEventWindow(costEvents);
            }
        }, `check + pay cost '${cost.constructor.name}'`);
    }

    private resolveTargets() {
        if (this.cancelled) {
            return;
        }
        this.context.stage = Stage.Target;

        const ability = this.context.ability;

        const hasThenSubStep = !!ability.properties?.then;
        // Opponent-chosen targets resolve here (after costs paid). Mark the player as having
        // resolved an ability this timepoint so the snapshot machinery requires opponent
        // confirmation if the rollback would erase what they revealed.
        if (ability.hasTargetsChosenByPlayer(this.context, this.context.player.opponent)) {
            this.context.player.hasResolvedAbilityThisTimepoint = true;
        }

        if (
            this.context.ability.hasTargets() &&
            !ability.hasSomeLegalTarget(this.context) &&
            !ability.canResolveWithoutLegalTargets &&
            !hasThenSubStep
        ) {
            // Ability cannot resolve, so display a message and cancel it
            this.game.addMessage('{0} attempted to use {1}, but there are insufficient legal targets', this.context.player, this.context.source);
            this.cancelled = true;
        } else if (this.targetResults.delayTargeting) {
            // Targeting was delayed due to an opponent needing to choose targets (which shouldn't happen until costs have been paid), so continue
            this.targetResults = ability.resolveRemainingTargets(this.context, this.targetResults.delayTargeting, null);
        } else if (this.targetResults.payCostsFirst || !ability.checkAllTargets(this.context)) {
            // Targeting was stopped by the player choosing to pay costs first, or one of the chosen targets is no longer legal. Retarget from scratch
            this.targetResults = ability.resolveTargets(this.context, null);
        }
    }

    private executeHandler() {
        if (this.cancelled) {
            this.checkResolveIfYouDoNot();
            for (const event of this.events) {
                event.cancel();
            }
            return;
        }

        // Catch the rare free-cost / no-target case where neither payCosts nor resolveTargets
        // marked the flag. Mirrors forceteki AbilityResolver.executeHandler.
        this.context.player.hasResolvedAbilityThisTimepoint = true;

        // Increment limits (limits aren't used up on cards in hand)
        if (this.context.ability.limit && this.context.source.zoneName !== ZoneName.Hand &&
          (!this.context.cardStateWhenInitiated || this.context.cardStateWhenInitiated.zoneName === this.context.source.zoneName)) {
            this.context.ability.limit.increment(this.context.player);
        }

        this.context.ability.displayMessage(this.context);

        // Flush messages deferred during target resolution (e.g., "names X using Y" from DropdownListTargetResolver).
        // Deferring ensures they appear after the primary ability message ("plays X").
        for (const msg of this.context.deferredMessages) {
            this.game.addMessage(msg.format, ...msg.args);
        }
        this.context.deferredMessages = [];

        this.context.stage = Stage.Effect;

        // Clear last-played-action-card when the player performs any move (quest, challenge, ink, etc.);
        // PlayCardAction will set it again when playing an action card.
        if (this.context.ability.isPlayerAction()) {
            this.context.game.clientUIProperties.lastPlayedCard = undefined;
        }

        this.context.ability.executeHandler(this.context);
    }

    private resetGameAbilityResolver() {
        this.game.currentAbilityResolver = this.currentAbilityResolver;
    }

    public override continue() {
        try {
            return this.pipeline.continue(this.game);
        } catch (err) {
            this.game.reportError(err, GameErrorSeverity.SevereGameMessageOnly);

            // if we hit an error resolving an ability, try to close out the ability gracefully and move on
            // to see if we can preserve a playable game state
            this.cancelled = true;
            this.resolutionCommitted = true;

            // the resetGameAbilityResolver step won't run now, and a stale resolver would block Game.directAction
            this.resetGameAbilityResolver();

            return true;
        }
    }

    public override toString() {
        return `'AbilityResolver: ${this.context.ability}'`;
    }
}
