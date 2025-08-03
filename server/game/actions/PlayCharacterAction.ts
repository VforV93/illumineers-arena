import { AbilityRestriction } from '../core/Constants.js';
import { PutIntoPlaySystem } from '../gameSystems/PutIntoPlaySystem';
import type { PlayCardContext, IPlayCardActionProperties } from '../core/ability/PlayCardAction.js';
import { PlayCardAction } from '../core/ability/PlayCardAction.js';
import * as Contract from '../core/utils/Contract.js';
import type { Card } from '../core/card/Card.js';
import type Game from '../core/Game.js';
import type { FormatMessage } from '../core/chat/GameChat.js';
import * as ChatHelpers from '../core/chat/ChatHelpers.js';
import type { AbilityContext } from '../core/ability/AbilityContext.js';


export type IPlayCharacterActionProperties = IPlayCardActionProperties & {
    entersExerted?: boolean;
};


export class PlayCharacterAction extends PlayCardAction {
    private entersExerted: boolean;

    public constructor(game: Game, card: Card, properties: IPlayCharacterActionProperties) {
        super(game, card, properties);

        // default to false
        this.entersExerted = !!properties.entersExerted;
    }

    public override executeHandler(context: PlayCardContext): void {
        Contract.assertTrue(context.source.isUnit());

        const events = [
            new PutIntoPlaySystem({
                target: context.source,
                controller: context.player,
                entersExerted: this.entersExerted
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
