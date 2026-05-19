import { AbilityType, SubStepCheck } from '../../Constants';
import * as Contract from '../../utils/Contract';
import type { TriggeredAbilityContext } from '../../ability/TriggeredAbilityContext';
import type { Card } from '../../card/Card';
import { TriggeredAbilityWindowTitle } from './TriggeredAbilityWindowTitle';
import { BaseStep } from '../BaseStep';
import type Game from '../../Game';
import { PromptType } from '../PromptInterfaces';
import type { Player } from '../../Player';
import type TriggeredAbility from '../../ability/TriggeredAbility';
import type { GameEvent } from '../../event/GameEvent';
import type { EventWindow } from '../../event/EventWindow';


export abstract class TriggerWindowBase extends BaseStep {
    /** Triggered effects / abilities that have not yet been resolved, organized by owning player */
    protected unresolved = new Map<Player, TriggeredAbilityContext[]>();

    /**
     * Tracks which `(ability, event)` pairs have already been added to this window. Without this,
     * the same trigger can register twice when an ability is re-emitted during nested resolution
     * (e.g. parent-window event re-emit inside `resolveEvents`). Mirrors forceteki TriggerWindowBase.
     */
    protected triggeredAbilityEvents = new Map<TriggeredAbility, GameEvent[]>();

    /** Already resolved effects / abilities */
    protected resolved: { ability: TriggeredAbility; event: GameEvent }[] = [];

    /** Chosen order of players to resolve in (active player first), null if not yet chosen */
    private resolvePlayerOrder?: Player[] = null;

    /** Index of the player currently resolving within resolvePlayerOrder */
    private resolvingPlayerIndex = 0;

    /** The events that were triggered as part of this window */
    protected triggeringEvents: GameEvent[] = [];

    protected choosePlayerResolutionOrderComplete = false;

    public get currentlyResolvingPlayer(): Player | null {
        if (!this.resolvePlayerOrder || this.resolvePlayerOrder.length === 0) {
            return null;
        }

        return this.resolvePlayerOrder[this.resolvingPlayerIndex] ?? null;
    }

    public get triggeredAbilities(): TriggeredAbilityContext[] {
        return Array.from(this.unresolved.values()).flat();
    }

    public constructor(
        game: Game,
        protected readonly triggerAbilityType: AbilityType.Triggered | AbilityType.ReplacementEffect | AbilityType.DelayedEffect,
        private readonly eventWindow?: EventWindow
    ) {
        super(game);

        if (eventWindow) {
            this.triggeringEvents = [...this.eventWindow.events];
        }
    }

    public addTriggeringEvents(newEvents: GameEvent[] = []) {
        for (const event of newEvents) {
            if (!this.triggeringEvents.includes(event)) {
                this.triggeringEvents.push(event);
            }
        }
    }

    public emitEvents(specificEvents = null) {
        let events;
        if (specificEvents) {
            for (const event of specificEvents) {
                Contract.assertArrayIncludes(this.triggeringEvents, event, `Event ${event.name} not found in triggering events: ${this.triggeringEvents.map((e) => e.name).join(', ')}`);
            }

            events = specificEvents;
        } else {
            events = this.triggeringEvents;
        }

        events = events.filter((event) => !event.isCancelledOrReplaced);

        for (const event of events) {
            this.game.emit(event.name + ':' + this.triggerAbilityType, event, this);
        }

        this.game.emit('aggregateEvent:' + this.triggerAbilityType, events, this);
    }

    public abstract shouldCleanUpTriggers(): boolean;

    protected abstract resolveAbility(context: TriggeredAbilityContext): void;

    public override continue() {
        if (this.shouldCleanUpTriggers()) {
            this.cleanUpTriggers();
            // if no abilities trigged, continue with game flow
            if (this.unresolved.size === 0) {
                return true;
            }

            if (!this.choosePlayerResolutionOrderComplete) {
                this.initializeResolvePlayerOrder();
            }
        }

        if (!this.choosePlayerResolutionOrderComplete) {
            return false;
        }

        // prompt for any abilities not yet resolved, otherwise we're done
        if (this.promptUnresolvedAbilities()) {
            return true;
        }

        return false;
    }

    public addTriggeredAbilityToWindow(context: TriggeredAbilityContext) {
        if ((context.event.canResolve || context.event.isResolved) && context.ability) {
            // Duplicate guard: if this ability already has this exact event registered, skip.
            const existingEvents = this.triggeredAbilityEvents.get(context.ability) || [];
            if (existingEvents.includes(context.event)) {
                return;
            }
            existingEvents.push(context.event);
            this.triggeredAbilityEvents.set(context.ability, existingEvents);

            if (!this.unresolved.has(context.player)) {
                this.unresolved.set(context.player, [context]);
            } else {
                this.unresolved.get(context.player).push(context);
            }

            if (this.resolvePlayerOrder && !this.resolvePlayerOrder.includes(context.player)) {
                this.resolvePlayerOrder.push(context.player);
            }

            // this.logBagState('addTriggeredAbilityToWindow');
        }
    }

    private initializeResolvePlayerOrder() {
        const activePlayer = this.game.getActivePlayer();
        const resolveOrder: Player[] = [];

        if (activePlayer) {
            resolveOrder.push(activePlayer);
            if (activePlayer.opponent) {
                resolveOrder.push(activePlayer.opponent);
            }
        }

        for (const player of this.unresolved.keys()) {
            if (!resolveOrder.includes(player)) {
                resolveOrder.push(player);
            }
        }

        if (resolveOrder.length === 0) {
            return;
        }

        this.resolvePlayerOrder = resolveOrder;
        this.resolvingPlayerIndex = 0;
        this.choosePlayerResolutionOrderComplete = true;

        for (const player of resolveOrder) {
            if (!this.unresolved.has(player)) {
                this.unresolved.set(player, []);
            }
        }
    }

    private advanceToNextResolvingPlayer() {
        Contract.assertNotNullLike(this.resolvePlayerOrder);

        if (this.resolvePlayerOrder.length === 0) {
            return false;
        }

        const startingIndex = this.resolvingPlayerIndex;
        const totalPlayers = this.resolvePlayerOrder.length;

        for (let offset = 1; offset <= totalPlayers; offset++) {
            const candidateIndex = (startingIndex + offset) % totalPlayers;
            const candidatePlayer = this.resolvePlayerOrder[candidateIndex];

            if (!this.unresolved.has(candidatePlayer)) {
                this.unresolved.set(candidatePlayer, []);
            }

            const candidateAbilities = this.unresolved.get(candidatePlayer);

            if (candidateAbilities.length === 0) {
                continue;
            }

            if (this.canAnyAbilitiesResolve(candidateAbilities)) {
                this.resolvingPlayerIndex = candidateIndex;
                return true;
            }

            this.unresolved.set(candidatePlayer, []);
        }

        return false;
    }

    protected assertWindowResolutionNotStarted(triggerTypeName: string, source: Card) {
        Contract.assertFalse(this.choosePlayerResolutionOrderComplete, `Attempting to add new triggered ${triggerTypeName} from source '${source.internalName}' to a window that has already started resolution`);
    }

    private promptUnresolvedAbilities() {
        Contract.assertNotNullLike(this.currentlyResolvingPlayer);

        this.choosePlayerResolutionOrderComplete = true;

        let abilitiesToResolve = this.unresolved.get(this.currentlyResolvingPlayer) ?? [];

        // this.logBagState(`promptUnresolvedAbilities:start:${this.getPlayerDebugLabel(this.currentlyResolvingPlayer)}`);

        // if none of the player's remaining abilities can resolve, skip to the next player
        if (!this.canAnyAbilitiesResolve(abilitiesToResolve)) {
            this.unresolved.set(this.currentlyResolvingPlayer, []);
            abilitiesToResolve = [];
        }

        while (abilitiesToResolve.length === 0) {
            if (!this.advanceToNextResolvingPlayer()) {
                return true;
            }

            abilitiesToResolve = this.unresolved.get(this.currentlyResolvingPlayer) ?? [];

            if (!this.canAnyAbilitiesResolve(abilitiesToResolve)) {
                this.unresolved.set(this.currentlyResolvingPlayer, []);
                abilitiesToResolve = [];
            }
        }

        // Check to if we're dealing with a multi-selection of the 'same' ability
        let isMultiSelectAbility = this.isMultiSelectAbility(abilitiesToResolve, this.resolved.map((resolved) => resolved.ability));

        // if an ability is triggered multiple times and uses a collective trigger, filter down to one instance of it
        if (isMultiSelectAbility && abilitiesToResolve[0].ability.collectiveTrigger) {
            abilitiesToResolve = [abilitiesToResolve[0]];
            this.unresolved.set(this.currentlyResolvingPlayer, abilitiesToResolve);
            isMultiSelectAbility = false;
        }

        // if there's more than one ability still unresolved, prompt for next selection
        if (abilitiesToResolve.length > 1) {
            this.promptForNextAbilityToResolve(isMultiSelectAbility);
            return false;
        }

        let abilityContextToResolve = abilitiesToResolve[0];
        if (isMultiSelectAbility) {
            abilityContextToResolve = abilityContextToResolve.createCopy({ overrideTitle: this.getOverrideTitle(abilityContextToResolve) });
        }

        this.resolveAbility(abilityContextToResolve);
        return false;
    }

    private getPlayerDebugLabel(player: Player | null | undefined) {
        if (!player) {
            return 'unknown-player';
        }

        const fallbackFields = player as unknown as { username?: string; name?: string; id?: string; state?: { id?: string } };

        return player.user?.username ??
          fallbackFields.username ??
          fallbackFields.name ??
          fallbackFields.state?.id ??
          fallbackFields.id ??
          'unknown-player';
    }

    /** Debug helper: prints the current bag of unresolved abilities */
    private logBagState(origin: string) {
        const snapshot = [...this.unresolved].map(([player, contexts]) => {
            const playerLabel = this.getPlayerDebugLabel(player);

            const abilities =
                contexts.length > 0
                    ? contexts.map((ctx) => {
                        const sourceTitle = ctx.source?.title ?? ctx.source?.internalName ?? 'unknown-source';
                        const abilityTitle = ctx.ability?.title ?? 'unknown-ability';
                        return `${abilityTitle} @ ${sourceTitle}`;
                    }).join('; ')
                    : 'none';

            return `${playerLabel}: [${abilities}]`;
        });

        const message = snapshot.length > 0 ? snapshot.join(' | ') : 'none';
        // Debug log requested by user; leave as console.log for visibility
        console.log(`[TriggerWindow][${origin}] pending abilities -> ${message}`);
    }

    /** Get the set of yet-unresolved abilities for the player whose turn it is to do resolution */
    private getCurrentlyResolvingAbilities() {
        Contract.assertNotNullLike(this.currentlyResolvingPlayer);
        Contract.assertMapHasKey(this.unresolved, this.currentlyResolvingPlayer);

        return this.unresolved.get(this.currentlyResolvingPlayer);
    }

    private getChoiceTitle(context: TriggeredAbilityContext, isMultiSelectAbility: boolean) {
        let title = isMultiSelectAbility ? this.getOverrideTitle(context) : context.ability.title;
        if (!context.ability.hasAnyLegalEffects(context, SubStepCheck.All)) {
            title = `(No effect) ${title}`;
        }

        return title;
    }

    private getOverrideTitle(context: TriggeredAbilityContext) {
        return `${context.ability.title}: ${context.event.card.title}`;
    }

    private isMultiSelectAbility(abilitiesToResolve: TriggeredAbilityContext[], resolvedAbilities: TriggeredAbility[]) {
        const uniqueAbilities = new Set([
            ...abilitiesToResolve.map((context) => context.ability),
            ...resolvedAbilities
        ]);
        return (resolvedAbilities.length + abilitiesToResolve.length > 1) && uniqueAbilities.size === 1;
    }


    private promptForNextAbilityToResolve(isMultiSelectAbility: boolean) {
        const abilitiesToResolve = this.getCurrentlyResolvingAbilities();

        let choices: string[] = [];
        let handlers: (() => void)[] = [];

        // If its a multi-select, append the card name at the end of the ability name to differentiate them
        choices = abilitiesToResolve.map((context) => this.getChoiceTitle(context, isMultiSelectAbility));
        const gameObjects = abilitiesToResolve.map((context) => context.source.uuid);
        if (isMultiSelectAbility) {
            handlers = abilitiesToResolve.map((context) => () => this.resolveAbility(context.createCopy({ overrideTitle: this.getOverrideTitle(context) })));
        } else {
            handlers = abilitiesToResolve.map((context) => () => this.resolveAbility(context));
        }

        this.game.promptWithHandlerMenu(this.currentlyResolvingPlayer, {
            activePromptTitle: 'Choose an ability to resolve:',
            waitingPromptTitle: 'Waiting for opponent to resolve the bag',
            source: 'Choose Triggered Ability Resolution Order',
            choices,
            gameObjects,
            handlers,
            promptType: PromptType.Bag
        });

        // TODO: a variation of this was being used in the L5R code to choose which card to activate triggered abilities on.
        // not used now b/c we're doing a shortcut where we just present each ability text name, which doesn't work well in all cases sadly.

        // this.game.promptForSelect(this.currentlyResolvingPlayer, Object.assign(this.getPromptForSelectProperties(), {
        //     onSelect: (player, card) => {
        //         this.resolveAbility(abilitiesToResolve.find((context) => context.source === card));
        //         return true;
        //     }
        // }));
    }

    // this is here to allow for overriding in subclasses
    protected getPromptForSelectProperties() {
        return this.getPromptProperties();
    }

    private getPromptProperties() {
        return {
            source: 'Triggered Abilities',
            availableCards: this.getAbilityResolutionCards(),
            activePromptTitle: TriggeredAbilityWindowTitle.getTitle(this.triggeringEvents),
            waitingPromptTitle: 'Waiting for opponent'
        };
    }

    protected postResolutionUpdate(resolver) {
        const unresolvedAbilitiesForPlayer = this.getCurrentlyResolvingAbilities();

        const justResolvedAbility = unresolvedAbilitiesForPlayer.find((context) =>
            context.ability === resolver.context.ability &&
            context.event === resolver.context.event
        );

        // if we can't find the ability to remove from the list, we have to error or else get stuck in an infinite loop
        if (justResolvedAbility == null) {
            throw Error(`Could not find the resolved ability of card ${justResolvedAbility.source.internalName} in the list of unresolved abilities for player ${this.currentlyResolvingPlayer}`);
        }

        unresolvedAbilitiesForPlayer.splice(unresolvedAbilitiesForPlayer.indexOf(justResolvedAbility), 1);
        this.resolved.push({ ability: resolver.context.ability, event: resolver.context.event });
    }

    /**
     * Builds a list of all the cards that own one or more of the triggered abilities
     * that are currently being evaluated
     */
    private getAbilityResolutionCards(): Card[] {
        const triggeringCards = new Set<Card>();
        const abilitiesAvailableForPlayer = this.getCurrentlyResolvingAbilities();

        for (const abilityContext of abilitiesAvailableForPlayer) {
            Contract.assertNotNullLike(abilityContext.source);
            triggeringCards.add(abilityContext.source);
        }

        return Array.from(triggeringCards);
    }

    protected cleanUpTriggers() {
        // remove any triggered abilities from cancelled events
        // this is necessary because we trigger abilities before any events in the window are executed, so if any were cancelled at execution time we need to clean up
        const preCleanupTriggers: [Player, TriggeredAbilityContext<Card>[]][] = [...this.unresolved];
        this.unresolved = new Map<Player, TriggeredAbilityContext[]>();

        for (const [player, triggeredAbilities] of preCleanupTriggers) {
            const cleanedAbilities = this.triggerAbilityType === AbilityType.Triggered
                ? triggeredAbilities.filter((context) => context.event.isResolved)
                : this.triggerAbilityType === AbilityType.ReplacementEffect
                    ? triggeredAbilities.filter((context) => context.event.canResolve)
                    : Contract.fail(`Unexpected trigger ability type ${this.triggerAbilityType}`);

            if (cleanedAbilities.length > 0) {
                this.unresolved.set(player, cleanedAbilities);
            }
        }

        if (this.unresolved.size === 0) {
            return;
        }

        const anyWithLegalTargets = this.canAnyAbilitiesResolve(
            [...this.unresolved].map(([, triggeredAbilityList]) => triggeredAbilityList).flat()
        );

        if (!anyWithLegalTargets) {
            this.unresolved = new Map();
            return;
        }
    }

    private canAnyAbilitiesResolve(triggeredAbilities: TriggeredAbilityContext[]) {
        return triggeredAbilities?.some((triggeredAbilityContext) => triggeredAbilityContext.ability.hasAnyLegalEffects(triggeredAbilityContext, SubStepCheck.All));
    }

    public abstract override toString(): string;
}
