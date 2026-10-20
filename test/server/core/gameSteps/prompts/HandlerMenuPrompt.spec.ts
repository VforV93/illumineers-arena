// eslint-disable-next-line @typescript-eslint/no-require-imports
const HandlerMenuPrompt = require('../../../../../server/game/core/gameSteps/prompts/HandlerMenuPrompt.js');

/**
 * `menuCommand` receives `arg` straight from the client. It must only run a real handler by index
 * and only honour 'cancel' when the prompt actually offers it (manual mode).
 */
describe('HandlerMenuPrompt.menuCommand', function() {
    let handlers: jasmine.Spy[];
    let prompt: { properties: { handlers: jasmine.Spy[]; cards: unknown[] }; game: { manualMode: boolean }; complete: jasmine.Spy };

    function menuCommand(arg: unknown): boolean {
        return HandlerMenuPrompt.prototype.menuCommand.call(prompt, null, arg);
    }

    beforeEach(function() {
        handlers = [jasmine.createSpy('handler0'), jasmine.createSpy('handler1')];
        prompt = {
            properties: { handlers, cards: [] },
            game: { manualMode: false },
            complete: jasmine.createSpy('complete'),
        };
    });

    it('runs the handler at a valid index and completes', function() {
        expect(menuCommand(1)).toBe(true);
        expect(handlers[1]).toHaveBeenCalled();
        expect(prompt.complete).toHaveBeenCalled();
    });

    it('rejects keys that resolve through the array prototype', function() {
        expect(menuCommand(['pop'])).toBe(false);
        expect(menuCommand(['constructor'])).toBe(false);
        expect(menuCommand(5)).toBe(false);
        expect(menuCommand(-1)).toBe(false);

        expect(handlers.length).toBe(2);
        expect(prompt.complete).not.toHaveBeenCalled();
    });

    it('ignores cancel outside manual mode', function() {
        expect(menuCommand('cancel')).toBe(false);
        expect(prompt.complete).not.toHaveBeenCalled();
    });

    it('honours cancel in manual mode', function() {
        prompt.game.manualMode = true;

        expect(menuCommand('cancel')).toBe(true);
        expect(prompt.complete).toHaveBeenCalled();
    });
});
