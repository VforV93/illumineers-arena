import { AbilityRestriction, CardType, EffectName, EventName, PhaseName, RelativePlayer, TargetMode, ZoneName } from '../../Constants';
import type Game from '../../Game';
import { Phase, PhaseInitializeMode } from './Phase';
import { SimpleStep } from '../SimpleStep';
import { GameEvent } from '../../event/GameEvent';
import * as GameSystemLibrary from '../../../gameSystems/GameSystemLibrary';
import { TriggerHandlingMode } from '../../event/EventWindow';
import type { Card } from '../../card/Card';
import type { ICardWithExertProperty } from '../../card/baseClasses/PlayableCard';
import type { Player } from '../../Player';
import * as CardSelectorFactory from '../../cardSelector/CardSelectorFactory';
import type { ISelectCardPromptProperties } from '../PromptInterfaces';
import { SelectCardMode } from '../PromptInterfaces';
import { SnapshotTimepoint } from '../../snapshot/SnapshotInterfaces';

const canReadyDuringRegroup = (card: { hasRestriction: (r: string) => boolean }) =>
    !(card.hasRestriction(AbilityRestriction.DoesNotReadyDuringRegroup) || card.hasRestriction(AbilityRestriction.Ready));

export class ReadyPhase extends Phase {
    public constructor(game: Game, initializeMode: PhaseInitializeMode = PhaseInitializeMode.Normal) {
        super(game, PhaseName.Ready);

        const phaseSteps: SimpleStep[] = [];
        // readyAllCards is the only inner step; skip it when rolling back to the end of the phase.
        if (initializeMode !== PhaseInitializeMode.RollbackToEndOfPhase) {
            phaseSteps.push(new SimpleStep(game, () => this.readyAllCards(initializeMode), 'readyAllCards'));
        }

        this.initialise(phaseSteps, initializeMode);
    }

    private readyAllCards(initializeMode: PhaseInitializeMode) {
        // Take a fresh ReadyCards intra-phase snapshot unless we're already resuming from one
        // (RollbackToWithinPhase resumes are landing here from a ReadyCards snapshot — skip the
        // snapshot to avoid clobbering the state we just rolled back to). Mirrors forceteki's
        // RegroupPhase.readyAllCards gating.
        const checkTakeSnapshot =
            initializeMode === PhaseInitializeMode.Normal ||
            this.game.snapshotManager.currentSnapshottedTimepointType !== SnapshotTimepoint.ReadyCards;
        if (checkTakeSnapshot) {
            // reset trackers indicating if a player has been prompted
            this.game.resetPromptedPlayersTracking();
            this.game.snapshotManager.moveToNextTimepoint(SnapshotTimepoint.ReadyCards);
        }

        const player = this.game.actionPhaseActivePlayer;
        // Include Characters, Items, and Locations - all exertable play cards can ready during Regroup
        const playCardsThatCanReady = player.getPlayCards({ condition: (card) => canReadyDuringRegroup(card) }) as ICardWithExertProperty[];
        const playCardsThatNeedReadying = playCardsThatCanReady.filter((card) => card.exerted);

        // MaxCharactersToReadyDuringRegroup limits only characters; Items and Locations always ready
        const charactersThatCanReady = playCardsThatCanReady.filter((card) => card.type === CardType.Character);
        const charactersThatNeedReadying = charactersThatCanReady.filter((card) => card.exerted);
        const nonCharacterCardsThatNeedReadying = playCardsThatNeedReadying.filter((card) => card.type !== CardType.Character);

        const maxValues = player.getOngoingEffectValues<number>(EffectName.MaxCharactersToReadyDuringRegroup);
        const maxCharactersToReady = maxValues.length > 0 ? Math.min(...maxValues) : undefined;

        if (maxCharactersToReady !== undefined && maxCharactersToReady < charactersThatNeedReadying.length) {
            const max = Math.max(0, maxCharactersToReady);
            if (max === 0) {
                // Only non-characters + inkwell when max is 0 (no characters can be readied)
                const cardsToReady = [...nonCharacterCardsThatNeedReadying, ...player.inkwell] as ICardWithExertProperty[];
                this.readyCardsAndOpenEventWindow(player, cardsToReady);
            } else {
                const context = this.game.getFrameworkContext(player);
                context.player = player;

                const selector = CardSelectorFactory.create({
                    mode: TargetMode.UpTo,
                    numCards: max,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: RelativePlayer.Self,
                    cardCondition: (card) => canReadyDuringRegroup(card) && (card as ICardWithExertProperty).exerted
                });

                // Capture selection here: when Done is pressed, onSelect runs then the prompt completes
                // and clearPrompts() clears player.selectedCards, so we must not rely on it in the next step
                let chosenCharactersToReady: Card[] = [];

                const promptProperties: ISelectCardPromptProperties = {
                    source: 'Regroup',
                    isOpponentEffect: false,
                    context,
                    selector,
                    selectCardMode: max === 1 ? SelectCardMode.Single : SelectCardMode.Multiple,
                    activePromptTitle: `Choose up to ${max} character(s) to ready at the start of your turn`,
                    onSelect: (cardParam) => {
                        chosenCharactersToReady = Array.isArray(cardParam) ? cardParam : [cardParam];
                        return true;
                    }
                };

                this.game.queueSimpleStep(() => {
                    const game = this.game as Game & { promptForSelect: (p: Player, props: ISelectCardPromptProperties) => void };
                    game.promptForSelect(player, promptProperties);
                }, 'prompt choose characters to ready');

                this.game.queueSimpleStep(() => {
                    const cardsToReady = [...chosenCharactersToReady, ...nonCharacterCardsThatNeedReadying, ...player.inkwell] as ICardWithExertProperty[];
                    if (chosenCharactersToReady.length === 0) {
                        this.game.addMessage('{0} chooses to ready no characters at the start of their turn.', player);
                    } else if (chosenCharactersToReady.length === 1) {
                        this.game.addMessage('{0} chooses to ready {1} at the start of their turn.', player, chosenCharactersToReady[0]);
                    } else {
                        const cardPlaceholders = chosenCharactersToReady.map((_, i) => `{${i + 1}}`).join(', ');
                        const format = `{0} chooses to ready ${cardPlaceholders.replace(/, (\{\d+\})$/, ' and $1')} at the start of their turn.`;
                        this.game.addMessage(format, player, ...chosenCharactersToReady);
                    }
                    this.readyCardsAndOpenEventWindow(player, cardsToReady);
                }, 'ready chosen cards and inkwell');
            }
        } else {
            // No prompt: ready all that need readying (or all if no limit) + inkwell; event is always emitted
            const cardsToReady: ICardWithExertProperty[] = maxCharactersToReady !== undefined
                ? [...charactersThatNeedReadying, ...nonCharacterCardsThatNeedReadying, ...player.inkwell]
                : [...playCardsThatCanReady, ...nonCharacterCardsThatNeedReadying, ...player.inkwell];
            this.readyCardsAndOpenEventWindow(player, cardsToReady);
        }

        if (checkTakeSnapshot) {
            // If a player was prompted during the ready step, store an Action snapshot so they can unwind to the prompt point.
            this.game.queueSimpleStep(() => this.takeActionSnapshotsForPromptedPlayers(), 'takeActionSnapshotsForPromptedPlayers');
        }
    }

    private readyCardsAndOpenEventWindow(player: Player, cardsToReady: ICardWithExertProperty[]) {
        const events = [new GameEvent(EventName.OnRegroupPhaseReadyCards, this.game.getFrameworkContext(), {})];
        GameSystemLibrary.ready({ isRegroupPhaseReadyStep: true, target: cardsToReady })
            .queueGenerateEventGameSteps(events, this.game.getFrameworkContext());
        this.game.queueSimpleStep(() => this.game.openEventWindow(events, TriggerHandlingMode.ResolvesTriggers), 'open event window for card readying effects');
    }
}
