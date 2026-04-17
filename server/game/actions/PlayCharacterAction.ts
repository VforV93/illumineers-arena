import { AbilityRestriction, KeywordName } from '../core/Constants.js';
import { PutIntoPlaySystem } from '../gameSystems/PutIntoPlaySystem';
import type { PlayCardContext, IPlayCardActionProperties } from '../core/ability/PlayCardAction.js';
import { PlayCardAction } from '../core/ability/PlayCardAction.js';
import * as Contract from '../core/utils/Contract.js';
import type { Card } from '../core/card/Card.js';
import type Game from '../core/Game.js';
import type { FormatMessage } from '../core/chat/GameChat.js';
import * as ChatHelpers from '../core/chat/ChatHelpers.js';
import type { AbilityContext } from '../core/ability/AbilityContext.js';
import { PromptType } from '../core/gameSteps/PromptInterfaces.js';


export type IPlayCharacterActionProperties = IPlayCardActionProperties & {
    entersExerted?: boolean | ((context: PlayCardContext) => boolean);
    mayEnterExerted?: boolean;
    entersDamageAmount?: number;
};


export class PlayCharacterAction extends PlayCardAction {
    private readonly entersExerted: boolean | ((context: PlayCardContext) => boolean);
    private readonly mayEnterExerted: boolean;
    private readonly entersDamageAmount: number;

    public constructor(game: Game, card: Card, properties: IPlayCharacterActionProperties) {
        super(game, card, properties);

        this.entersExerted = properties.entersExerted ?? false;
        this.mayEnterExerted = properties.mayEnterExerted ?? false;
        this.entersDamageAmount = properties.entersDamageAmount || 0;
    }

    private getResolvedEntersExerted(context: PlayCardContext): boolean {
        return typeof this.entersExerted === 'function' ? this.entersExerted(context) : !!this.entersExerted;
    }

    public override executeHandler(context: PlayCardContext): void {
        Contract.assertTrue(context.source.isCharacter());

        const resolvedExerted = this.getResolvedEntersExerted(context);

        const hasBodyguard = context.source.hasSomeKeyword(KeywordName.Bodyguard);
        // If the card has Bodyguard keyword or mayEnterExerted and entersExerted hasn't been set yet, prompt the player
        if ((hasBodyguard || this.mayEnterExerted) && resolvedExerted === false) {
            const promptTitle = hasBodyguard
                ? `Do you want to play ${context.source.titleAndSubtitle} as Bodyguard?`
                : `Do you want to play ${context.source.titleAndSubtitle} exerted?`;
            context.game.queueSimpleStep(() => {
                context.game.promptWithHandlerMenu(context.player, {
                    activePromptTitle: promptTitle,
                    source: context.source,
                    gameObject: this.card.uuid,
                    promptType: PromptType.ChooseModal,
                    choices: ['Play Exerted', 'Play Ready'],
                    handlers: [
                        () => {
                            context.game.queueSimpleStep(() => this.executePlayCharacter(context, true), 'execute play character exerted');
                        },
                        () => {
                            context.game.queueSimpleStep(() => this.executePlayCharacter(context, false), 'execute play character ready');
                        }
                    ]
                });
            }, 'prompt for exerted choice');
        } else {
            this.executePlayCharacter(context, resolvedExerted);
        }
    }

    private executePlayCharacter(context: PlayCardContext, overrideEntersExerted?: boolean): void {
        const entersExerted = overrideEntersExerted !== undefined ? overrideEntersExerted : this.getResolvedEntersExerted(context);
        const events = [
            new PutIntoPlaySystem({
                target: context.source,
                controller: context.player,
                entersExerted,
                entersDamageAmount: this.entersDamageAmount
            }).generateEvent(context),
            this.generateOnPlayEvent(context)
        ];

        // if (context.playType === PlayType.Smuggle) {  // TODO: remove this?
        //     this.addSmuggleEvent(events, context);
        // }

        context.game.openEventWindow(events);
    }

    public override displayMessage(context: AbilityContext): void {
        const playTypeDescription = '';
        // if (context.playType === PlayType.Smuggle) {
        //     playTypeDescription = ' using Smuggle';
        // }
        let costDescription: FormatMessage | string = '';
        const costMessages = this.getCostsMessages(context);
        if (costMessages.length > 0) {
            costDescription = { format: `, ${ChatHelpers.formatWithLength(costMessages.length)}`, args: costMessages };
        }

        context.game.addMessage('{0} plays {1}{2}{3}', context.player, context.source, playTypeDescription, costDescription);
    }

    public override clone(overrideProperties: Partial<Omit<IPlayCardActionProperties, 'playType'>>) {
        return new PlayCharacterAction(this.game, this.card, { ...this.createdWithProperties, ...overrideProperties });
    }

    public override meetsRequirements(context = this.createContext(), ignoredRequirements: string[] = []): string {
        if (
            context.player.hasRestriction(AbilityRestriction.PlayCharacter, context) ||
            context.player.hasRestriction(AbilityRestriction.PutIntoPlay, context) ||
            context.source.hasRestriction(AbilityRestriction.EnterPlay, context)
        ) {
            return 'restriction';
        }
        return super.meetsRequirements(context, ignoredRequirements);
    }
}
