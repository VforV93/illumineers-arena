import { Lobby } from '../../../server/gamenode/Lobby';
import { LorcanaGameFormat, GamesToWinMode, MatchmakingType } from '../../../server/LorcanaGameFormat';
import type { MockUser, MockSocket } from '../../helpers/Mocks';
import { logger } from '../../../server/logger';

describe('Lobby freeChat tests', function () {
    integration(function (contextRef) {
        let lobby: Lobby;
        let gameServer: jasmine.SpyObj<any>;
        let user1: MockUser;
        let user2: MockUser;
        let socket1: MockSocket;
        let socket2: MockSocket;

        function buildLobby(): Lobby {
            const cardDataGetter = jasmine.createSpyObj('cardDataGetter', ['getCardData']);
            const deckValidator = jasmine.createSpyObj('deckValidator', ['validateInternalDeck', 'getUnimplementedCardsInDeck']);
            deckValidator.validateInternalDeck.and.returnValue({});
            deckValidator.getUnimplementedCardsInDeck.and.returnValue([]);
            const discordDispatcher = jasmine.createSpyObj('discordDispatcher', ['dispatch']);

            gameServer = jasmine.createSpyObj('gameServer', [
                'getUserLobbyId',
                'removeLobby',
                'requeueUser',
                'recordExpiringMatchmakingEntry',
                'getNewGameStartBlockReason',
                'registerDisconnect',
            ]);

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

        function addBothUsers(l: Lobby): void {
            l.users.push({
                id: user1.getId(),
                username: user1.getUsername(),
                state: 'connected',
                socket: socket1,
                ready: false,
                reportedBugs: 0,
                role: null,
                user: user1,
                cardback: null,
                avatar: 'test',
            } as any);
            l.users.push({
                id: user2.getId(),
                username: user2.getUsername(),
                state: 'connected',
                socket: socket2,
                ready: false,
                reportedBugs: 0,
                role: null,
                user: user2,
                cardback: null,
                avatar: 'test',
            } as any);
        }

        beforeEach(function () {
            const { internalClasses } = contextRef;
            user1 = internalClasses.user1;
            user2 = internalClasses.user2;
            socket1 = internalClasses.socket1;
            socket2 = internalClasses.socket2;

            lobby = buildLobby();
            addBothUsers(lobby);
        });

        // ─── requestFreeChat ──────────────────────────────────────────────────────

        describe('requestFreeChat', function () {
            it('sends freeChatRequest to opponent socket and records initiator', function () {
                const sendSpy = spyOn(socket2, 'send');
                (lobby as any).requestFreeChat(socket1);
                expect(sendSpy).toHaveBeenCalledWith('freeChatRequest');
                expect((lobby as any).freeChatRequestInitiatorId).toBe(user1.getId());
            });

            it('is a no-op when freeChatEnabled is already true', function () {
                (lobby as any).freeChatEnabled = true;
                const sendSpy = spyOn(socket2, 'send');
                (lobby as any).requestFreeChat(socket1);
                expect(sendSpy).not.toHaveBeenCalled();
            });

            it('is a no-op when a request is already pending', function () {
                (lobby as any).freeChatRequestInitiatorId = user1.getId();
                const sendSpy = spyOn(socket2, 'send');
                (lobby as any).requestFreeChat(socket1);
                expect(sendSpy).not.toHaveBeenCalled();
                expect((lobby as any).freeChatRequestInitiatorId).toBe(user1.getId());
            });

            it('is a no-op when the opponent has no socket', function () {
                lobby.users = [lobby.users[0]];
                const sendSpy = spyOn(socket2, 'send');
                (lobby as any).requestFreeChat(socket1);
                expect(sendSpy).not.toHaveBeenCalled();
                expect((lobby as any).freeChatRequestInitiatorId).toBeNull();
            });

            it('is a no-op when the opponent is disconnected (socket retained but state is disconnected)', function () {
                lobby.users[1].state = 'disconnected';
                const sendSpy = spyOn(socket2, 'send');
                (lobby as any).requestFreeChat(socket1);
                expect(sendSpy).not.toHaveBeenCalled();
                expect((lobby as any).freeChatRequestInitiatorId).toBeNull();
            });
        });

        // ─── respondFreeChat ──────────────────────────────────────────────────────

        describe('respondFreeChat', function () {
            beforeEach(function () {
                (lobby as any).freeChatRequestInitiatorId = user1.getId();
            });

            it('accepted: enables free chat and notifies initiator', function () {
                const sendSpy = spyOn(socket1, 'send');
                (lobby as any).respondFreeChat(socket2, true);
                expect((lobby as any).freeChatEnabled).toBe(true);
                expect((lobby as any).freeChatRequestInitiatorId).toBeNull();
                expect(sendSpy).toHaveBeenCalledWith('freeChatResponse', { accepted: true });
            });

            it('declined: does not enable free chat and notifies initiator', function () {
                const sendSpy = spyOn(socket1, 'send');
                (lobby as any).respondFreeChat(socket2, false);
                expect((lobby as any).freeChatEnabled).toBe(false);
                expect((lobby as any).freeChatRequestInitiatorId).toBeNull();
                expect(sendSpy).toHaveBeenCalledWith('freeChatResponse', { accepted: false });
            });

            it('initiator cannot respond to their own request', function () {
                const sendSpy = spyOn(socket1, 'send');
                (lobby as any).respondFreeChat(socket1, true);
                expect((lobby as any).freeChatEnabled).toBe(false);
                expect((lobby as any).freeChatRequestInitiatorId).toBe(user1.getId());
                expect(sendSpy).not.toHaveBeenCalled();
            });

            it('is a no-op when freeChatEnabled is already true', function () {
                (lobby as any).freeChatEnabled = true;
                (lobby as any).freeChatRequestInitiatorId = null;
                const sendSpy = spyOn(socket1, 'send');
                (lobby as any).respondFreeChat(socket2, true);
                expect(sendSpy).not.toHaveBeenCalled();
            });

            it('is a no-op when no request is pending', function () {
                (lobby as any).freeChatRequestInitiatorId = null;
                const sendSpy = spyOn(socket1, 'send');
                (lobby as any).respondFreeChat(socket2, true);
                expect((lobby as any).freeChatEnabled).toBe(false);
                expect(sendSpy).not.toHaveBeenCalled();
            });
        });

        // ─── setUserDisconnected ──────────────────────────────────────────────────

        describe('setUserDisconnected', function () {
            it('initiator disconnects - notifies responder and clears request', function () {
                (lobby as any).freeChatRequestInitiatorId = user1.getId();
                const sendSpy = spyOn(socket2, 'send');
                lobby.setUserDisconnected(user1.getId(), socket1.id);
                expect((lobby as any).freeChatRequestInitiatorId).toBeNull();
                expect(sendSpy).toHaveBeenCalledWith('freeChatResponse', { accepted: false });
            });

            it('responder disconnects - notifies initiator and clears request', function () {
                (lobby as any).freeChatRequestInitiatorId = user1.getId();
                const sendSpy = spyOn(socket1, 'send');
                lobby.setUserDisconnected(user2.getId(), socket2.id);
                expect((lobby as any).freeChatRequestInitiatorId).toBeNull();
                expect(sendSpy).toHaveBeenCalledWith('freeChatResponse', { accepted: false });
            });

            it('no notification when no request was pending', function () {
                const sendSpy1 = spyOn(socket1, 'send');
                const sendSpy2 = spyOn(socket2, 'send');
                lobby.setUserDisconnected(user1.getId(), socket1.id);
                expect(sendSpy1).not.toHaveBeenCalled();
                expect(sendSpy2).not.toHaveBeenCalled();
            });
        });

        // ─── resendPendingFreeChatRequestIfReconnectingUser ───────────────────────

        describe('resendPendingFreeChatRequestIfReconnectingUser', function () {
            it('resends freeChatRequest to the reconnecting responder', function () {
                (lobby as any).freeChatRequestInitiatorId = user1.getId();
                const sendSpy = spyOn(socket2, 'send');
                (lobby as any).resendPendingFreeChatRequestIfReconnectingUser(user2.getId());
                expect(sendSpy).toHaveBeenCalledWith('freeChatRequest');
            });

            it('skips resend when reconnecting user is the initiator', function () {
                (lobby as any).freeChatRequestInitiatorId = user1.getId();
                const sendSpy = spyOn(socket1, 'send');
                (lobby as any).resendPendingFreeChatRequestIfReconnectingUser(user1.getId());
                expect(sendSpy).not.toHaveBeenCalled();
            });

            it('skips resend when freeChatEnabled', function () {
                (lobby as any).freeChatEnabled = true;
                (lobby as any).freeChatRequestInitiatorId = user1.getId();
                const sendSpy = spyOn(socket2, 'send');
                (lobby as any).resendPendingFreeChatRequestIfReconnectingUser(user2.getId());
                expect(sendSpy).not.toHaveBeenCalled();
            });

            it('skips resend when no request is pending', function () {
                const sendSpy = spyOn(socket2, 'send');
                (lobby as any).resendPendingFreeChatRequestIfReconnectingUser(user2.getId());
                expect(sendSpy).not.toHaveBeenCalled();
            });
        });

        // ─── removeUser ───────────────────────────────────────────────────────────

        describe('removeUser', function () {
            it('clears freeChatEnabled and pending request when a user leaves', function () {
                (lobby as any).freeChatEnabled = true;
                (lobby as any).freeChatRequestInitiatorId = user1.getId();
                lobby.removeUser(user1.getId());
                expect((lobby as any).freeChatEnabled).toBe(false);
                expect((lobby as any).freeChatRequestInitiatorId).toBeNull();
            });

            it('initiator leaves - notifies responder with freeChatResponse { accepted: false }', function () {
                (lobby as any).freeChatRequestInitiatorId = user1.getId();
                const sendSpy = spyOn(socket2, 'send');
                lobby.removeUser(user1.getId());
                expect((lobby as any).freeChatRequestInitiatorId).toBeNull();
                expect(sendSpy).toHaveBeenCalledWith('freeChatResponse', { accepted: false });
            });

            it('responder leaves - notifies initiator with freeChatResponse { accepted: false }', function () {
                (lobby as any).freeChatRequestInitiatorId = user1.getId();
                const sendSpy = spyOn(socket1, 'send');
                lobby.removeUser(user2.getId());
                expect((lobby as any).freeChatRequestInitiatorId).toBeNull();
                expect(sendSpy).toHaveBeenCalledWith('freeChatResponse', { accepted: false });
            });

            it('no notification when no request was pending', function () {
                const sendSpy1 = spyOn(socket1, 'send');
                const sendSpy2 = spyOn(socket2, 'send');
                lobby.removeUser(user1.getId());
                expect(sendSpy1).not.toHaveBeenCalled();
                expect(sendSpy2).not.toHaveBeenCalled();
            });
        });

        // ─── startGameAsync ───────────────────────────────────────────────────────

        describe('startGameAsync', function () {
            beforeEach(function () {
                // Stop execution before new Game(…) — the freechat cancellation happens
                // before buildGameSettings is called, so spies are already captured.
                spyOn(lobby as any, 'buildGameSettings').and.throwError('stop-before-game');
                gameServer.getNewGameStartBlockReason.and.returnValue(null);
                // startGameAsync catches the thrown error and logs it; keep the suite output clean.
                spyOn(logger, 'error').and.stub();
            });

            it('notifies both players and clears the request when a game starts with a pending free-chat invite', async function () {
                (lobby as any).freeChatRequestInitiatorId = user1.getId();
                const sendSpy1 = spyOn(socket1, 'send');
                const sendSpy2 = spyOn(socket2, 'send');

                // startGameAsync catches all errors internally; the promise always resolves.
                await (lobby as any).startGameAsync();

                expect((lobby as any).freeChatRequestInitiatorId).toBeNull();
                expect(sendSpy1).toHaveBeenCalledWith('freeChatResponse', { accepted: false });
                expect(sendSpy2).toHaveBeenCalledWith('freeChatResponse', { accepted: false });
            });

            it('is a no-op for free-chat when no request was pending', async function () {
                const sendSpy1 = spyOn(socket1, 'send');
                const sendSpy2 = spyOn(socket2, 'send');

                await (lobby as any).startGameAsync();

                expect((lobby as any).freeChatRequestInitiatorId).toBeNull();
                expect(sendSpy1).not.toHaveBeenCalledWith('freeChatResponse', jasmine.anything());
                expect(sendSpy2).not.toHaveBeenCalledWith('freeChatResponse', jasmine.anything());
            });
        });

        // ─── cleanLobby ───────────────────────────────────────────────────────────

        describe('cleanLobby', function () {
            it('clears freeChatEnabled and pending request', function () {
                (lobby as any).freeChatEnabled = true;
                (lobby as any).freeChatRequestInitiatorId = user1.getId();
                lobby.cleanLobby();
                expect((lobby as any).freeChatEnabled).toBe(false);
                expect((lobby as any).freeChatRequestInitiatorId).toBeNull();
            });
        });

        // ─── onLobbyMessage (disallowed dispatch) ─────────────────────────────────

        describe('onLobbyMessage', function () {
            it('rejects cancelPendingFreeChatRequest so state and responder UI stay consistent', async function () {
                (lobby as any).freeChatRequestInitiatorId = user1.getId();
                const sendSpy1 = spyOn(socket1, 'send');
                const sendSpy2 = spyOn(socket2, 'send');
                const cancelSpy = jasmine.createSpy('cancelPendingFreeChatRequest');
                (lobby as any).cancelPendingFreeChatRequest = cancelSpy;

                await (lobby as any).onLobbyMessage(socket2, 'cancelPendingFreeChatRequest');

                expect(cancelSpy).not.toHaveBeenCalled();
                expect((lobby as any).freeChatRequestInitiatorId).toBe(user1.getId());
                expect(sendSpy1).not.toHaveBeenCalled();
                expect(sendSpy2).not.toHaveBeenCalled();
            });

            it('rejects resendPendingFreeChatRequestIfReconnectingUser', async function () {
                (lobby as any).freeChatRequestInitiatorId = user1.getId();
                const resendSpy = jasmine.createSpy('resendPendingFreeChatRequestIfReconnectingUser');
                (lobby as any).resendPendingFreeChatRequestIfReconnectingUser = resendSpy;

                await (lobby as any).onLobbyMessage(socket2, 'resendPendingFreeChatRequestIfReconnectingUser');

                expect(resendSpy).not.toHaveBeenCalled();
            });

            it('rejects clearBo3TransitionTimer', async function () {
                const clearSpy = jasmine.createSpy('clearBo3TransitionTimer');
                (lobby as any).clearBo3TransitionTimer = clearSpy;

                await (lobby as any).onLobbyMessage(socket1, 'clearBo3TransitionTimer');

                expect(clearSpy).not.toHaveBeenCalled();
            });

            it('rejects markMatchmakingCanceled', async function () {
                const cancelSpy = jasmine.createSpy('markMatchmakingCanceled');
                (lobby as any).markMatchmakingCanceled = cancelSpy;

                await (lobby as any).onLobbyMessage(socket1, 'markMatchmakingCanceled');

                expect(cancelSpy).not.toHaveBeenCalled();
            });

            it('rejects handleMatchmakingDisconnect', async function () {
                const disconnectSpy = jasmine.createSpy('handleMatchmakingDisconnect');
                (lobby as any).handleMatchmakingDisconnect = disconnectSpy;

                await (lobby as any).onLobbyMessage(socket1, 'handleMatchmakingDisconnect');

                expect(disconnectSpy).not.toHaveBeenCalled();
            });

            it('rejects handleMatchmakingAccept', async function () {
                const acceptSpy = jasmine.createSpy('handleMatchmakingAccept');
                (lobby as any).handleMatchmakingAccept = acceptSpy;

                await (lobby as any).onLobbyMessage(socket1, 'handleMatchmakingAccept');

                expect(acceptSpy).not.toHaveBeenCalled();
            });
        });

        // ─── onGameMessage (game command allowlist) ───────────────────────────────

        describe('onGameMessage', function () {
            const internalGameMethods = [
                'endGame',
                'rotateActivePlayer',
                'beginRound',
                'shuffleDeck',
                'initialiseAsync',
                'queueStep',
                'setUndoConfirmationRequired',
                'questAll',
                'togglePromptedActionWindow',
                'emit',
            ];

            let game: jasmine.SpyObj<any>;

            beforeEach(function () {
                game = jasmine.createSpyObj('game', ['continue', 'onPlayerAction', 'cardClicked', ...internalGameMethods]);
                game.winnerNames = [];
                (lobby as any).game = game;
                spyOn(lobby, 'sendGameState').and.stub();
                spyOn(logger, 'warn').and.stub();
            });

            it('dispatches a client command to the game with the acting user id', async function () {
                await (lobby as any).onGameMessage(socket1, 'cardClicked', 'card-uuid');

                expect(game.cardClicked).toHaveBeenCalledWith(user1.getId(), 'card-uuid');
                expect(game.continue).toHaveBeenCalled();
            });

            for (const command of internalGameMethods) {
                it(`rejects the engine-internal Game method '${command}'`, async function () {
                    await (lobby as any).onGameMessage(socket1, command, user2.getId());

                    expect(game[command]).not.toHaveBeenCalled();
                    expect(game.continue).not.toHaveBeenCalled();
                });
            }
        });

        // ─── getLobbyState ────────────────────────────────────────────────────────

        describe('getLobbyState', function () {
            it('includes freeChatEnabled: true when chat is open', function () {
                (lobby as any).freeChatEnabled = true;
                const state = (lobby as any).getLobbyState(lobby.users[0]);
                expect(state.freeChatEnabled).toBe(true);
            });

            it('includes freeChatEnabled: false by default', function () {
                const state = (lobby as any).getLobbyState(lobby.users[0]);
                expect(state.freeChatEnabled).toBe(false);
            });

            // ─── rankingUpdate reconnect snapshot ────────────────────────────

            it('includes rankingUpdate for player 1 when rankingUpdateResult is set', function () {
                const p1Snapshot = { mmrBefore: { rating: 1000, rd: 200, vol: 0.06 }, mmrAfter: { rating: 1020, rd: 195, vol: 0.06 } };
                const p2Snapshot = { mmrBefore: { rating: 1000, rd: 200, vol: 0.06 }, mmrAfter: { rating: 980, rd: 195, vol: 0.06 } };
                (lobby as any).rankingUpdateResult = { player1: p1Snapshot, player2: p2Snapshot };
                (lobby as any).rankingUpdatePlayerIds = [lobby.users[0].id, lobby.users[1].id];

                const state = (lobby as any).getLobbyState(lobby.users[0]);
                expect(state.rankingUpdate).toEqual(p1Snapshot);
            });

            it('includes rankingUpdate for player 2 when rankingUpdateResult is set', function () {
                const p1Snapshot = { mmrBefore: { rating: 1000, rd: 200, vol: 0.06 }, mmrAfter: { rating: 1020, rd: 195, vol: 0.06 } };
                const p2Snapshot = { mmrBefore: { rating: 1000, rd: 200, vol: 0.06 }, mmrAfter: { rating: 980, rd: 195, vol: 0.06 } };
                (lobby as any).rankingUpdateResult = { player1: p1Snapshot, player2: p2Snapshot };
                (lobby as any).rankingUpdatePlayerIds = [lobby.users[0].id, lobby.users[1].id];

                const state = (lobby as any).getLobbyState(lobby.users[1]);
                expect(state.rankingUpdate).toEqual(p2Snapshot);
            });

            it('omits rankingUpdate when rankingUpdateResult is not set', function () {
                const state = (lobby as any).getLobbyState(lobby.users[0]);
                expect(state.rankingUpdate).toBeUndefined();
            });

            it('omits rankingUpdate for a user whose id does not match either player', function () {
                const p1Snapshot = { mmrBefore: { rating: 1000, rd: 200, vol: 0.06 }, mmrAfter: { rating: 1020, rd: 195, vol: 0.06 } };
                const p2Snapshot = { mmrBefore: { rating: 1000, rd: 200, vol: 0.06 }, mmrAfter: { rating: 980, rd: 195, vol: 0.06 } };
                (lobby as any).rankingUpdateResult = { player1: p1Snapshot, player2: p2Snapshot };
                (lobby as any).rankingUpdatePlayerIds = ['other-player-1', 'other-player-2'];

                const state = (lobby as any).getLobbyState(lobby.users[0]);
                expect(state.rankingUpdate).toBeUndefined();
            });
        });
    });
});
