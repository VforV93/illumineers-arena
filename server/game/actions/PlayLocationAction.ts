import type { AbilityContext } from '../core/ability/AbilityContext';
import type { IPlayCardActionProperties, PlayCardContext } from '../core/ability/PlayCardAction';
import { PlayCardAction } from '../core/ability/PlayCardAction';
import type { Card } from '../core/card/Card';
import type { FormatMessage } from '../core/chat/GameChat';
import type Game from '../core/Game';
import * as Contract from '../core/utils/Contract.js';
import { PutLocationIntoPlaySystem } from '../gameSystems/PutIntoPlaySystem';
import * as ChatHelpers from '../core/chat/ChatHelpers.js';
import { AbilityRestriction } from '../core/Constants';

export class PlayLocationAction extends PlayCardAction {
    public constructor(game: Game, card: Card, properties: IPlayCardActionProperties) {
        super(game, card, properties);
    }

    public override executeHandler(context: PlayCardContext): void {
        Contract.assertTrue(context.source.isLocation());

        const events = [
            new PutLocationIntoPlaySystem({
                target: context.source,
                controller: context.player,
                entersExerted: true
            }).generateEvent(context),
            this.generateOnPlayEvent(context)
        ];

        context.game.openEventWindow(events);
    }

    public override displayMessage(context: AbilityContext): void {
        const playTypeDescription = '';
        let costDescription: FormatMessage | string = '';
        const costMessages = this.getCostsMessages(context);
        if (costMessages.length > 0) {
            costDescription = { format: `, ${ChatHelpers.formatWithLength(costMessages.length)}`, args: costMessages };
        }

        context.game.addMessage('{0} plays {1}{2}{3}', context.player, context.source, playTypeDescription, costDescription);
    }

    public override meetsRequirements(context = this.createContext(), ignoredRequirements: string[] = []): string {
        if (
            context.player.hasRestriction(AbilityRestriction.PlayLocation, context) ||
            context.player.hasRestriction(AbilityRestriction.PutIntoPlay, context)
        ) {
            return 'restriction';
        }
        return super.meetsRequirements(context, ignoredRequirements);
    }

    public override clone(overrideProperties: Partial<IPlayCardActionProperties>): PlayCardAction {
        throw new Error('Method not implemented.');
    }
}