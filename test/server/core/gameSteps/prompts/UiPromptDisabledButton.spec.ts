import { UiPrompt } from '../../../../../server/game/core/gameSteps/prompts/UiPrompt';
import type { IPlayerPromptStateProperties } from '../../../../../server/game/core/PlayerPromptState';
import type { Player } from '../../../../../server/game/core/Player';
import type Game from '../../../../../server/game/core/Game';

/** Minimal prompt whose menuCommand accepts any arg, so only UiPrompt's own check can reject one. */
class TwoButtonPrompt extends UiPrompt {
    public readonly receivedArgs: string[] = [];

    public constructor(game: Game, private readonly player: Player) {
        super(game);
    }

    protected override activeCondition(player: Player) {
        return player === this.player;
    }

    public override activePromptInternal(): IPlayerPromptStateProperties {
        return {
            menuTitle: 'Choose one',
            buttons: [
                { text: 'Enabled', arg: 'enabled' },
                { text: 'Disabled', arg: 'disabled', disabled: true },
            ],
            promptUuid: this.uuid,
        };
    }

    public override menuCommand(_player: Player, arg: string): boolean {
        this.receivedArgs.push(arg);
        this.complete();
        return true;
    }
}

describe('UiPrompt menu commands', function() {
    integration(function(contextRef) {
        beforeEach(function () {
            return contextRef.setupTestAsync({
                phase: 'action',
                player1: {},
                player2: {}
            });
        });

        it('rejects the arg of a disabled button and still accepts an enabled one', function () {
            const { context } = contextRef;

            const prompt = new TwoButtonPrompt(context.game, context.player1Object);
            context.game.queueStep(prompt);
            context.game.continue();

            expect(context.player1).toHaveExactPromptButtons(['Enabled', 'Disabled']);

            expect(context.game.menuButton(context.player1Object.id, 'disabled', prompt.uuid)).toBeFalse();
            context.game.continue();
            expect(prompt.receivedArgs).toEqual([]);
            expect(prompt.isComplete()).toBeFalse();

            context.player1.clickPrompt('Enabled');
            expect(prompt.receivedArgs).toEqual(['enabled']);
            expect(prompt.isComplete()).toBeTrue();
        });
    });
});
