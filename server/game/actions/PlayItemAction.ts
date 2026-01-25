import type { IPlayCardActionProperties, PlayCardContext } from '../core/ability/PlayCardAction';
import { PlayCardAction } from '../core/ability/PlayCardAction';
import type { Card } from '../core/card/Card';
import * as Contract from '../core/utils/Contract.js';
import type Game from '../core/Game';
import { PutItemIntoPlaySystem } from '../gameSystems/PutIntoPlaySystem';
import type { AbilityContext } from '../core/ability/AbilityContext';
import * as ChatHelpers from '../core/chat/ChatHelpers.js';
import type { FormatMessage } from '../core/chat/GameChat';
import { AbilityRestriction } from '../core/Constants';


export type IPlayItemActionProperties = IPlayCardActionProperties & {
    entersExerted?: boolean;
};

export class PlayItemAction extends PlayCardAction {
    private entersExerted: boolean;
    public constructor(game: Game, card: Card, properties: IPlayItemActionProperties) {
        super(game, card, properties);

        // default to false
        this.entersExerted = !!properties.entersExerted;
    }

    public override executeHandler(context: PlayCardContext): void {
        Contract.assertTrue(context.source.isItem());

        const events = [
            new PutItemIntoPlaySystem({
                target: context.source,
                controller: context.player,
                entersExerted: this.entersExerted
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
            context.player.hasRestriction(AbilityRestriction.PlayItem, context) ||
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