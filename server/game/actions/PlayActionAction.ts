import type { MoveZoneDestination } from '../core/Constants.js';
import { AbilityRestriction, EffectName, RelativePlayer, ZoneName } from '../core/Constants.js';
import * as Contract from '../core/utils/Contract.js';
import type { PlayCardContext, IPlayCardActionProperties } from '../core/ability/PlayCardAction.js';
import { PlayCardAction } from '../core/ability/PlayCardAction.js';
import { AbilityResolver } from '../core/gameSteps/AbilityResolver.js';
import type { AbilityContext } from '../core/ability/AbilityContext.js';
import type { ITargetResult } from '../core/ability/abilityTargets/TargetResolver.js';
import { PromptType } from '../core/gameSteps/PromptInterfaces.js';

export class PlayActionAction extends PlayCardAction {
    private earlyTargetResults?: ITargetResult;

    public override executeHandler(context: PlayCardContext): void {
        Contract.assertTrue(context.source.isAction());

        this.moveEventToDiscard(context);

        const actionAbility = context.source.getActionAbility();
        const abilityContext = actionAbility.createContext();
        abilityContext.playType = context.playType;
        if (this.earlyTargetResults) {
            this.copyContextTargets(context, abilityContext);
        }

        const destinationAfterPlay = this.createdWithProperties.destinationAfterPlay;
        // When card is moved to an alternate destination (e.g. bottom of deck), skip zone requirement so the effect still resolves after the move.
        const ignoredRequirements = destinationAfterPlay != null ? ['player', 'zone'] : ['player'];
        const abilityResolver = new AbilityResolver(context.game, abilityContext, false, null, this.earlyTargetResults, ignoredRequirements);

        context.game.queueStep(abilityResolver);
        context.game.queueSimpleStep(() => {
            // If the ability was cancelled it won't appears in the chat log so we need to log the message here
            if (abilityResolver.cancelled && abilityResolver.resolutionCommitted) {
                this.game.addMessage('{0} plays {1}', context.player, context.source);
            }
        }, 'log play action action for cancelled resolutions');
    }

    public override clone(overrideProperties: Partial<Omit<IPlayCardActionProperties, 'playType'>>) {
        return new PlayActionAction(this.game, this.card, { ...this.createdWithProperties, ...overrideProperties });
    }

    public override meetsRequirements(context = this.createContext(), ignoredRequirements: string[] = []): string {
        if (
            context.player.hasRestriction(AbilityRestriction.PlayAction, context) ||
            context.source.hasRestriction(AbilityRestriction.Play, context)
        ) {
            return 'restriction';
        }
        return super.meetsRequirements(context, ignoredRequirements);
    }

    /** Override that allows doing the card selection / prompting for an event card _before_ it is moved to discard for play so we can present a cancel option */
    public override resolveEarlyTargets(context: PlayCardContext, passHandler = null, canCancel = false) {
        Contract.assertTrue(context.source.isAction());

        const actionAbility = context.source.getActionAbility();

        // if the opponent will be making any selections or the ability is optional, then we need to do play in the correct order (i.e. move to discard first, then select)
        if (
            actionAbility.hasTargetsChosenByPlayer(context, context.player.opponent) ||
            actionAbility.playerChoosingOptional === RelativePlayer.Opponent ||
            actionAbility.optional ||
            // this.usesExploit(context as unknown as AbilityContext<IEventCard>) ||
            actionAbility.cannotTargetFirst
        ) {
            return this.getDefaultTargetResults(context);
        }

        const actionAbilityContext = actionAbility.createContext();
        actionAbilityContext.playType = context.playType;

        this.copyContextTargets(context, actionAbilityContext);
        this.earlyTargetResults = actionAbility.resolveEarlyTargets(actionAbilityContext, passHandler, canCancel);

        this.game.queueSimpleStep(() => this.copyContextTargets(actionAbilityContext, context), 'copy event targets to play context');

        this.game.queueSimpleStep(() => {
            if (this.earlyTargetResults.cancelled || !this.earlyTargetResults.canCancel) {
                return;
            }

            const requirements = actionAbility.meetsRequirements(actionAbilityContext, ['player', 'zone'], true);
            if (requirements === '' && !context.source.isBlank() && context.source.isImplemented) {
                return;
            }

            let reason = '';
            if (context.source.isBlank()) {
                const blankSource = context.source.getOngoingEffectSources(EffectName.Blank);
                reason = `due to an ongoing effect of ${blankSource[0].title}`;
            } else if (!context.source.isImplemented) {
                reason = 'because the card is not implemented yet';
            }

            this.game.promptWithHandlerMenu(context.player, {
                activePromptTitle: `Playing ${context.source.title} will have no effect${reason.length > 0 ? ` ${reason}` : ''}. Are you sure you want to play it?`,
                choices: ['Play anyway', 'Cancel'],
                promptType: PromptType.Bag,
                handlers: [
                    () => undefined,
                    () => {
                        this.earlyTargetResults.cancelled = true;
                    }
                ]
            });
        }, 'check if played event has any effect');

        return this.earlyTargetResults;
    }

    private copyContextTargets(from: AbilityContext, to: AbilityContext) {
        to.target = from.target;
        to.targets = from.targets;
        to.select = from.select;
        to.selects = from.selects;
    }

    public moveEventToDiscard(context: PlayCardContext) {
        const destination: MoveZoneDestination = this.createdWithProperties.destinationAfterPlay ?? ZoneName.Discard;

        const additionalProps: any = {
            resolver: this,
            handler: () => context.source.moveTo(destination)
        };

        // For Sing Together songs, add the singers to the event.
        // SelectCardSystem stores the chosen characters in context.targets['cost'] during cost resolution.
        if (context.playType === 'playFromHandSingTogether' && context.targets?.cost != null) {
            const singers = Array.isArray(context.targets.cost) ? context.targets.cost : [context.targets.cost];
            additionalProps.singers = singers;
        }

        const cardPlayedAction = this.generateOnPlayEvent(context, additionalProps);

        const events = [cardPlayedAction];

        context.game.openEventWindow(events);
    }
}
