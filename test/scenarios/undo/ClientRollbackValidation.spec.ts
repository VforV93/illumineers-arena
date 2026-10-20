/* global undoIntegration */

import { Lobby } from '../../../server/gamenode/Lobby';
import { LorcanaGameFormat, GamesToWinMode, MatchmakingType } from '../../../server/LorcanaGameFormat';
import { PhaseName } from '../../../server/game/core/Constants';
import { MockSocket, MockUser } from '../../helpers/Mocks';
import { logger } from '../../../server/logger';

// The client's undo button sends `rollbackToSnapshot` through the lobby's `game` socket message,
// with settings taken straight from the payload. The lobby must only forward a quick rollback for
// the acting player while the undo button would be offered; anything else is a no-op.
describe('Client rollback validation', function () {
    undoIntegration(function (contextRef) {
        let lobby: Lobby;
        let socket1: MockSocket;
        let socket2: MockSocket;
        let rollbackSpy: jasmine.Spy;

        function buildLobby(): Lobby {
            const cardDataGetter = jasmine.createSpyObj('cardDataGetter', ['getCardData']);
            const deckValidator = jasmine.createSpyObj('deckValidator', ['validateInternalDeck', 'getUnimplementedCardsInDeck']);
            deckValidator.validateInternalDeck.and.returnValue({});
            deckValidator.getUnimplementedCardsInDeck.and.returnValue([]);
            const discordDispatcher = jasmine.createSpyObj('discordDispatcher', ['dispatch']);
            const gameServer = jasmine.createSpyObj('gameServer', ['getUserLobbyId', 'removeLobby', 'registerDisconnect']);

            return new Lobby(
                'Test Lobby',
                MatchmakingType.Custom,
                LorcanaGameFormat.Core,
                GamesToWinMode.BestOfOne,
                cardDataGetter,
                deckValidator,
                gameServer,
                discordDispatcher
            );
        }

        function addLobbyUser(user: MockUser, socket: MockSocket): void {
            lobby.users.push({
                id: user.getId(),
                username: user.getUsername(),
                state: 'connected',
                socket,
                ready: true,
                reportedBugs: 0,
                role: null,
                user,
                cardback: null,
                avatar: 'test',
            } as any);
        }

        function sendRollbackAsync(socket: MockSocket, settings: unknown): Promise<void> {
            return (lobby as any).onGameMessage(socket, 'rollbackToSnapshot', settings);
        }

        beforeEach(async function () {
            await contextRef.setupTestAsync({
                phase: 'action',
                player1: {
                    hand: ['captain hook_forceful duelist'],
                    inkwell: 5
                },
                player2: {
                    hand: ['doc_bold knight'],
                    inkwell: 5
                }
            });

            const { context } = contextRef;

            // Lobby users must share ids with the game's players, like in a real lobby.
            const user1 = new MockUser(context.player1Object.id, 'player1');
            const user2 = new MockUser(context.player2Object.id, 'player2');
            socket1 = new MockSocket('socket-player1', user1);
            socket2 = new MockSocket('socket-player2', user2);

            lobby = buildLobby();
            addLobbyUser(user1, socket1);
            addLobbyUser(user2, socket2);
            (lobby as any).game = context.game;

            spyOn(lobby, 'sendGameState').and.stub();
            spyOn(logger, 'warn').and.stub();
            rollbackSpy = spyOn(context.game, 'rollbackToSnapshot').and.callThrough();
        });

        it('forwards the undo button request, rebuilt with only the quick type and the acting player', async function () {
            const { context } = contextRef;

            context.player1.clickCard(context.captainHookForcefulDuelist);
            context.player1.clickPrompt('Play Captain Hook');
            expect(context.captainHookForcefulDuelist).toBeInZone('character');

            await sendRollbackAsync(socket1, { type: 'quick', playerId: context.player1Object.id, snapshotId: 0 });

            expect(rollbackSpy).toHaveBeenCalledOnceWith(context.player1Object.id, { type: 'quick', playerId: context.player1Object.id });
            expect(context.captainHookForcefulDuelist).toBeInZone('hand');
        });

        it('ignores a quick rollback that names the opponent\'s playerId', async function () {
            const { context } = contextRef;

            context.player1.clickCard(context.captainHookForcefulDuelist);
            context.player1.clickPrompt('Play Captain Hook');

            // Player2 asks for player1's quick snapshot, which would undo player1's play.
            await sendRollbackAsync(socket2, { type: 'quick', playerId: context.player1Object.id });

            expect(rollbackSpy).not.toHaveBeenCalled();
            expect(context.captainHookForcefulDuelist).toBeInZone('character');
            expect(context.game.actionPhaseActivePlayer).toBe(context.player1Object);
            expect(context.player1).toHaveEnabledPromptButton('Pass');
        });

        it('ignores rollbacks with a snapshot type the client cannot request', async function () {
            const { context } = contextRef;

            const manualSnapshotId = contextRef.snapshot.takeManualSnapshot(context.player1Object);

            context.player1.clickCard(context.captainHookForcefulDuelist);
            context.player1.clickPrompt('Play Captain Hook');

            const craftedSettings = [
                { type: 'manual', playerId: context.player1Object.id, snapshotId: manualSnapshotId },
                { type: 'phase', phaseName: PhaseName.Action },
                { type: 'action', playerId: context.player1Object.id },
                { type: 'unknown', playerId: context.player1Object.id },
                null,
                'quick',
            ];

            for (const settings of craftedSettings) {
                await sendRollbackAsync(socket1, settings);

                expect(rollbackSpy).withContext(JSON.stringify(settings)).not.toHaveBeenCalled();
            }

            expect(context.captainHookForcefulDuelist).toBeInZone('character');

            expect(context.game.actionPhaseActivePlayer).toBe(context.player1Object);
            expect(context.player1).toHaveEnabledPromptButton('Pass');
        });

        it('ignores a quick rollback by the inactive player during the Action phase', async function () {
            const { context } = contextRef;

            context.player1.clickCard(context.captainHookForcefulDuelist);
            context.player1.clickPrompt('Play Captain Hook');
            context.player1.passAction();
            expect(context.game.actionPhaseActivePlayer).toBe(context.player2Object);

            context.player2.clickCard(context.docBoldKnight);
            context.player2.clickPrompt('Play Doc');

            // Player1's stale quick snapshot predates player2's turn, so rolling back to it would
            // undo player2's play.
            await sendRollbackAsync(socket1, { type: 'quick', playerId: context.player1Object.id });

            expect(rollbackSpy).not.toHaveBeenCalled();
            expect(context.docBoldKnight).toBeInZone('character');
            expect(context.captainHookForcefulDuelist).toBeInZone('character');
            expect(context.game.currentPhase).toBe(PhaseName.Action);
            expect(context.game.actionPhaseActivePlayer).toBe(context.player2Object);
            expect(context.player2).toHaveEnabledPromptButton('Pass');
        });
    });
});
