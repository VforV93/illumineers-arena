import sinon from 'sinon';

import { DeckService } from '../../../server/utils/deck/DeckService';
import { logger } from '../../../server/logger';

/**
 * `MongoDBService.getDeckAsync` falls back to shared built-in decks for any user. Editing or
 * soft-deleting must still only touch the caller's own decks, otherwise one user could rename,
 * rewrite or hide a built-in deck for everyone.
 */
describe('DeckService built-in deck protection', function() {
    const BUILT_IN_DECK_ID = 'system-starter-amber';

    let service: DeckService;
    let fakeDb: { getDeckAsync: sinon.SinonStub; saveDeckAsync: sinon.SinonStub };
    let sandbox: sinon.SinonSandbox;

    beforeEach(function() {
        sandbox = sinon.createSandbox();
        sandbox.stub(logger, 'error');
        sandbox.stub(logger, 'info');

        const builtInDeck = {
            id: BUILT_IN_DECK_ID,
            userId: 'system',
            isDeleted: false,
            deck: { name: 'Starter Amber', isBuiltInDeck: true, deckJSON: [], ink_colors: [] },
        };
        fakeDb = {
            getDeckAsync: sinon.stub().resolves(builtInDeck),
            saveDeckAsync: sinon.stub().resolves(),
        };
        service = new DeckService();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (service as any).dbServicePromise = Promise.resolve(fakeDb);
    });

    afterEach(function() {
        sandbox.restore();
    });

    it('does not soft-delete a built-in deck on behalf of a user', async function() {
        const result = await service.softDeleteDeckAsync('discord_attacker', BUILT_IN_DECK_ID);

        expect(result).toBeNull();
        expect(fakeDb.saveDeckAsync.called).toBe(false);
    });

    it('does not edit a built-in deck on behalf of a user', async function() {
        const result = await service.editDeckAsync('discord_attacker', BUILT_IN_DECK_ID, {
            name: 'Hijacked',
            deckJSON: [],
            contentDeckId: 'new-content-id',
        });

        expect(result).toBeNull();
        expect(fakeDb.saveDeckAsync.called).toBe(false);
    });
});
