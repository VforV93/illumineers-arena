import type { AbilityContext } from '../core/ability/AbilityContext';
import { CardTargetSystem, type ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import type { GameEvent } from '../core/event/GameEvent';
import { MetaEventName } from '../core/Constants';
import type { IChoicesInterface } from '../TargetInterfaces';
import type { GameSystem } from '../core/gameSystem/GameSystem';
import type { Player } from '../core/Player';
import { PromptType } from '../core/gameSteps/PromptInterfaces';
import * as Contract from '../core/utils/Contract';
import * as Helpers from '../core/utils/Helpers';

export interface IPlayModalCardProperties<TContext extends AbilityContext = AbilityContext> extends ICardTargetSystemProperties {
    amountOfChoices: number;
    choices: IChoicesInterface | ((context: TContext) => IChoicesInterface);
    decidingPlayer?: Player | ((context: TContext) => Player);
}

export class ChooseModalEffectsSystem<TContext extends AbilityContext = AbilityContext> extends CardTargetSystem<TContext, IPlayModalCardProperties> {
    public override readonly name = 'ChooseModalEffectsSystem';
    public override readonly eventName = MetaEventName.ChooseModalEffects;

    // eslint-disable-next-line @typescript-eslint/no-empty-function
    public override eventHandler(event): void { }

    public override queueGenerateEventGameSteps(events: GameEvent[], context: TContext): void {
        const properties = this.generatePropertiesFromContext(context);
        const listOfAvailableEffects =
            typeof properties.choices === 'function'
                ? properties.choices(context)
                : properties.choices;
        const decidingPlayer = this.resolveDecidingPlayer(properties, context);

        // recursively calls the function and removes handlers from the list until the player can't make anymore choices.
        const choiceHandler = (listOfAvailableEffects: IChoicesInterface, amountOfRemainingChoices: number, gameObject: string) => {
            if (amountOfRemainingChoices === 0) {
                return;
            }
            // setup the choices for the modal card
            context.game.promptWithHandlerMenu(decidingPlayer, {
                activePromptTitle: Object.keys(listOfAvailableEffects).length !== amountOfRemainingChoices
                    ? `Choose ${amountOfRemainingChoices} of the following`
                    : 'Choose in which order to resolve the effects',
                waitingPromptTitle: 'Waiting for opponent to resolve the Bag',
                promptType: PromptType.ChooseModal,
                choices: Object.keys(listOfAvailableEffects),
                gameObject: gameObject,
                handlers: Object.entries(listOfAvailableEffects).map((selectedEffect: [string, GameSystem]) => () => this.pushEvent(
                    events,
                    selectedEffect[0],
                    selectedEffect[1],
                    context,
                    amountOfRemainingChoices,
                    listOfAvailableEffects,
                    gameObject,
                    choiceHandler
                ))
            });
        };

        Contract.assertTrue(
            !Array.isArray(properties.target) || properties.target.length <= 1 || properties.target.every((t) => t.uuid === properties.target[0].uuid),
            'ChooseModalEffectsSystem: target array contains elements with different uuids'
        );
        choiceHandler(listOfAvailableEffects, properties.amountOfChoices, Helpers.asArray(properties.target ?? [])[0]?.uuid);
    }

    // Helper method for pushing the correct event into the events array.
    private pushEvent(
        events: GameEvent[],
        selectedPrompt: string,
        selectedSystem: GameSystem,
        context: TContext,
        amountOfRemainingChoices: number,
        listOfAvailableEffects: IChoicesInterface,
        gameObject: string,
        choiceHandler: (choices: IChoicesInterface, amountOfChoices: number, gameObject: string) => void,
    ) {
        // Add generate event to perform the gameSystem selected
        context.game.queueSimpleStep(() => {
            const eventsForThisAction = [];
            // When we open the window ourselves (non-last choice), tell child systems (e.g. SelectCardSystem) not to open it again
            const callerOpensEventWindow = amountOfRemainingChoices !== 1;
            selectedSystem.queueGenerateEventGameSteps(eventsForThisAction, context, { callerOpensEventWindow } as any);
            context.game.addMessage('{0} chooses "{1}"', context.source.owner, selectedPrompt);
            context.game.queueSimpleStep(() => {
                if (amountOfRemainingChoices !== 1) {
                    // Open separate window - do NOT push to main events or they'd be resolved twice
                    context.game.openEventWindow(eventsForThisAction);
                } else {
                    // Last choice: push to main events so the ability resolver opens them
                    for (const event of eventsForThisAction) {
                        events.push(event);
                    }
                }
            }, `open event window for playModalCard system ${selectedSystem.name}`);
        }, `check and add events for playModalCard system ${selectedSystem.name}`);

        // remove the selected choice from the list
        const entries = Object.entries(listOfAvailableEffects);
        const reducedListOfAvailableEffects = Object.fromEntries(entries.filter(([key]) => key !== selectedPrompt));

        choiceHandler(reducedListOfAvailableEffects, (amountOfRemainingChoices - 1), gameObject);
    }

    private resolveDecidingPlayer(properties: IPlayModalCardProperties<TContext>, context: TContext): Player {
        const decidingPlayer = properties.decidingPlayer;
        if (typeof decidingPlayer === 'function') {
            return decidingPlayer(context) || context.player;
        }
        return decidingPlayer ?? context.player;
    }
}