import type { AbilityContext } from '../core/ability/AbilityContext';
import type { IShiftPlayActionProperties, PlayCardContext } from '../core/ability/PlayCardAction';
import type { Card } from '../core/card/Card';
import type { ICharacterCard } from '../core/card/propertyMixins/CharacterProperties';
import type Game from '../core/Game';
import type { GameEvent } from '../core/event/GameEvent';
import { ShiftStepsSystem } from '../gameSystems/ShiftStepsSystem';
import { PlayCharacterAction } from './PlayCharacterAction';
import * as Contract from '../core/utils/Contract';
import * as Helpers from '../core/utils/Helpers';
import { AbilityRestriction, KeywordName, RelativePlayer } from '../core/Constants';
import { PromptType } from '../core/gameSteps/PromptInterfaces.js';
import { TriggerHandlingMode } from '../core/event/EventWindow';

export class PlayShiftCharacterAction extends PlayCharacterAction {
    private shiftEntersExerted?: boolean;

    public constructor(game: Game, card: Card, properties: IShiftPlayActionProperties) {
        super(game, card,
            {
                ...properties,
                targetResolver: {
                    activePromptTitle: `Shift ${card.title} to`,
                    cardCondition: (card, context) => (
                        properties.attachTargetCondition
                            ? properties.attachTargetCondition(card, context)
                            : true
                    ),
                    immediateEffect: new ShiftStepsSystem((context) => ({ shiftingCharacter: context.source })),
                    controller: RelativePlayer.Self,
                }
            }
        );
    }

    public override executeHandler(context: PlayCardContext) {
        Contract.assertTrue(context.source.isCharacter());
        Contract.assertTrue(context.source.canBeInPlay());

        const targetArray = Helpers.asArray(context.target);
        Contract.assertTrue(targetArray.length === 1, 'PlayShiftCharacterAction expects exactly one target');
        const targetCard = targetArray[0];
        Contract.assertTrue(targetCard?.isCharacter?.(), 'Shift target must be a character');
        context.target = targetCard;

        // If the shifting character has Bodyguard keyword and shiftEntersExerted hasn't been set yet, prompt the player
        if (context.source.hasSomeKeyword(KeywordName.Bodyguard) && this.shiftEntersExerted === undefined && !targetCard.exerted) {
            context.game.queueSimpleStep(() => {
                context.game.promptWithHandlerMenu(context.player, {
                    activePromptTitle: `Do you want to play ${context.source.titleAndSubtitle} as Bodyguard?`,
                    source: context.source,
                    gameObject: this.card.uuid,
                    promptType: PromptType.ChooseModal,
                    choices: ['Play Exerted', 'Play Ready'],
                    handlers: [
                        () => {
                            this.shiftEntersExerted = true;
                            context.game.queueSimpleStep(() => this.executeShift(context), 'execute shift character exerted(Bodyguard)');
                        },
                        () => {
                            this.shiftEntersExerted = false;
                            context.game.queueSimpleStep(() => this.executeShift(context), 'execute shift character ready(Bodyguard)');
                        }
                    ]
                });
            }, 'prompt for bodyguard choice on shift');
        } else {
            // If no Bodyguard or already decided, use the shifted character's exerted state (default behavior)
            this.executeShift(context);
        }
    }

    private executeShift(context: PlayCardContext): void {
        Contract.assertTrue(context.target != null, 'Shift target is required');
        Contract.assertTrue(context.target.isCharacter(), 'Shift target must be a character');
        Contract.assertTrue(context.source.isCharacter(), 'Shifting character must be a character');

        const shiftSystem = new ShiftStepsSystem((context) => ({ shiftingCharacter: context.source as ICharacterCard, entersExerted: this.shiftEntersExerted }));
        const events: GameEvent[] = [];

        // Add the shift event (this will queue ShiftFlow)
        shiftSystem.queueGenerateEventGameSteps(events, context, { target: context.target });

        // Open event window with shift event
        context.game.openEventWindow(events);

        // Queue OnCardPlayed event to fire AFTER ShiftFlow completes (card will be in play by then)
        context.game.queueSimpleStep(() => {
            context.game.openEventWindow(this.generateOnPlayEvent(context, { attachTarget: context.target }), TriggerHandlingMode.ResolvesTriggers);
        }, 'fire OnCardPlayed after shift');
    }

    public override meetsRequirements(context = this.createContext(), ignoredRequirements: string[] = []): string {
        if (
            context.player.hasRestriction(AbilityRestriction.PutIntoPlayShift, context) ||
            context.player.hasRestriction(AbilityRestriction.PutIntoPlay, context)
        ) {
            return 'restriction';
        }

        if (!this.hasSomeLegalTarget(context)) {
            return 'attachTarget';
        }

        return super.meetsRequirements(context, ignoredRequirements);
    }

    public override displayMessage(context: AbilityContext) {
        const playTypeDescription = '';
        context.game.addMessage('{0} plays {1}{2}, shifting it to {3}', context.player, context.source, playTypeDescription, context.target);
    }
}