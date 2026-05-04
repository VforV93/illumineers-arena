
describe('QueueHandler tests', function() {
    integration(function (contextRef) {
        // Testing `addPlayer`
        describe('addPlayer', function() {
            it('should add a player to waiting list when no socket provided', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1
                });

                const foundPlayer = internalClasses.queueHandler.findPlayer(internalClasses.user1.getId());
                expect(foundPlayer).toBeDefined();
                expect(foundPlayer.player.state).toBe(internalClasses.QueuedPlayerState.WaitingForConnection);
                expect(foundPlayer.format.LorcanaFormat).toBe(internalClasses.LorcanaGameFormat.Core);
                expect(foundPlayer.format.gamesToWinMode).toBe('bestOfOne');
            });

            it('should immediately connect player when socket is provided', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                const foundPlayer = internalClasses.queueHandler.findPlayer(internalClasses.user1.getId());
                expect(foundPlayer).toBeDefined();
                expect(foundPlayer.player.state).toBe(internalClasses.QueuedPlayerState.Connected);
                expect(foundPlayer.player.socket).toBe(internalClasses.socket1);
            });

            it('should remove existing player when adding same user to different format', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };
                const nextSetPreviewFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.NextSetPreview, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                // Add player to Core format
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                // Add same player to NextSetPreview format
                internalClasses.queueHandler.addPlayer(nextSetPreviewFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                // Should only be in NextSetPreview format now
                const constructedPlayer = internalClasses.queueHandler.findPlayer(internalClasses.user1.getId());
                expect(constructedPlayer?.format.LorcanaFormat).toBe(internalClasses.LorcanaGameFormat.NextSetPreview);
                expect(constructedPlayer?.format.gamesToWinMode).toBe('bestOfOne');
            });

            it('should throw error when player is null', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                expect(() => {
                    internalClasses.queueHandler.addPlayer(coreFormat, null);
                }).toThrow();

                expect(() => {
                    internalClasses.queueHandler.addPlayer(null, {
                        user: internalClasses.user1,
                        deck: internalClasses.mockDeck1
                    });
                }).toThrow();
            });
        });

        // Testing `connectPlayer`
        describe('connectPlayer', function() {
            it('should connect a waiting player', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                // Add player without socket
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1
                });

                // Connect the player
                internalClasses.queueHandler.connectPlayer(internalClasses.user1.getId(), internalClasses.socket1);

                const foundPlayer = internalClasses.queueHandler.findPlayer(internalClasses.user1.getId());
                expect(foundPlayer?.player.state).toBe(internalClasses.QueuedPlayerState.Connected);
                expect(foundPlayer?.player.socket).toBe(internalClasses.socket1);
            });

            it('should throw error when connecting non-existent player', function() {
                const { internalClasses } = contextRef;

                expect(() => {
                    internalClasses.queueHandler.connectPlayer('nonexistent', internalClasses.socket1);
                }).toThrowError('Contract assertion failure: Player nonexistent is not in the queue');
            });

            it('should reconnect player with new socket', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                // Add and connect player
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                // Connect with new socket
                internalClasses.queueHandler.connectPlayer(internalClasses.user1.getId(), internalClasses.socket2);

                const foundPlayer = internalClasses.queueHandler.findPlayer(internalClasses.user1.getId());
                expect(foundPlayer.player.socket).toBe(internalClasses.socket2);
            });
        });

        // Testing `disconnectPlayer`
        describe('disconnectPlayer', function() {
            it('should move connected player to waiting state', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                // Add and connect player
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                // Disconnect player
                internalClasses.queueHandler.disconnectPlayer(internalClasses.user1.getId(), internalClasses.socket1.id);

                const foundPlayer = internalClasses.queueHandler.findPlayer(internalClasses.user1.getId());
                expect(foundPlayer?.player.state).toBe(internalClasses.QueuedPlayerState.WaitingForConnection);
                expect(foundPlayer?.player.socket).toBeUndefined();
            });

            it('should not disconnect player with different socket id', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                // Add and connect player
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                // Try to disconnect with wrong socket id
                internalClasses.queueHandler.disconnectPlayer(internalClasses.user1.getId(), 'wrong-socket-id');

                const foundPlayer = internalClasses.queueHandler.findPlayer(internalClasses.user1.getId());
                expect(foundPlayer?.player.state).toBe(internalClasses.QueuedPlayerState.Connected);
                expect(foundPlayer?.player.socket).toBe(internalClasses.socket1);
            });

            it('should not affect non-existent player', function() {
                const { internalClasses } = contextRef;
                expect(() => {
                    internalClasses.queueHandler.disconnectPlayer('nonexistent', 'socket-id');
                }).not.toThrow();
            });
        });

        // Testing `isConnected`
        describe('isConnected', function() {
            it('should return true for connected player with matching socket', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                expect(internalClasses.queueHandler.isConnected(internalClasses.user1.getId(), internalClasses.socket1.id)).toBe(true);
            });

            it('should return false for connected player with different socket', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                expect(internalClasses.queueHandler.isConnected(internalClasses.user1.getId(), 'different-socket')).toBe(false);
            });

            it('should return false for waiting player', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1
                });

                // `null` because waiting player
                expect(internalClasses.queueHandler.isConnected(internalClasses.user1.getId(), 'any-socket')).toBeNull();
            });

            it('should return false for non-existent player', function() {
                const { internalClasses } = contextRef;
                expect(internalClasses.queueHandler.isConnected('nonexistent', 'any-socket')).toBeNull();
            });
        });

        // Testing `removePlayer`
        describe('removePlayer', function() {
            it('should remove connected player from queue', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                internalClasses.queueHandler.removePlayer(internalClasses.user1.getId(), 'Test removal');

                expect(internalClasses.queueHandler.findPlayer(internalClasses.user1.getId())).toBeNull();
            });

            it('should remove waiting player from waiting list', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1
                });

                internalClasses.queueHandler.removePlayer(internalClasses.user1.getId(), 'Test removal');

                expect(internalClasses.queueHandler.findPlayer(internalClasses.user1.getId())).toBeNull();
            });

            it('should not affect non-existent player', function() {
                const { internalClasses } = contextRef;
                expect(() => {
                    internalClasses.queueHandler.removePlayer('nonexistent', 'Test removal');
                }).not.toThrow();
            });
        });

        // Testing `findPlayer` (public method that uses private methods)
        describe('findPlayer', function() {
            it('should find connected player', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                const foundPlayer = internalClasses.queueHandler.findPlayer(internalClasses.user1.getId());
                expect(foundPlayer).toBeDefined();
                expect(foundPlayer.player.user.getId()).toBe(internalClasses.user1.getId());
                expect(foundPlayer.format.LorcanaFormat).toBe(internalClasses.LorcanaGameFormat.Core);
                expect(foundPlayer.format.gamesToWinMode).toBe('bestOfOne');
            });

            it('should find waiting player', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1
                });

                const foundPlayer = internalClasses.queueHandler.findPlayer(internalClasses.user1.getId());
                expect(foundPlayer).toBeDefined();
                expect(foundPlayer.player.user.getId()).toBe(internalClasses.user1.getId());
                expect(foundPlayer.format.LorcanaFormat).toBe(internalClasses.LorcanaGameFormat.Core);
                expect(foundPlayer.format.gamesToWinMode).toBe('bestOfOne');
            });

            it('should return null for non-existent player', function() {
                const { internalClasses } = contextRef;
                expect(internalClasses.queueHandler.findPlayer('nonexistent')).toBeNull();
            });
        });

        // Testing `getNextMatchPair`
        describe('getNextMatchPair', function() {
            it('should return null when queue has less than 2 players', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                const pair = internalClasses.queueHandler.getNextMatchPair(coreFormat);
                expect(pair).toBeNull();
            });

            it('should return null when queue is empty', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                const pair = internalClasses.queueHandler.getNextMatchPair(coreFormat);
                expect(pair).toBeNull();
            });

            it('should return first two players from queue', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user2,
                    deck: internalClasses.mockDeck2,
                    socket: internalClasses.socket2
                });
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user3,
                    deck: internalClasses.mockDeck3,
                    socket: internalClasses.socket3
                });

                const pair = internalClasses.queueHandler.getNextMatchPair(coreFormat);
                expect(pair).toBeDefined();
                expect(pair.length).toBe(2);
                expect(pair?.[0].user.getId()).toBe(internalClasses.user1.getId());
                expect(pair?.[1].user.getId()).toBe(internalClasses.user2.getId());
            });

            it('should remove matched players from queue', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user2,
                    deck: internalClasses.mockDeck2,
                    socket: internalClasses.socket2
                });

                internalClasses.queueHandler.getNextMatchPair(coreFormat);

                // Players should be removed from queue
                expect(internalClasses.queueHandler.findPlayer(internalClasses.user1.getId())).toBeNull();
                expect(internalClasses.queueHandler.findPlayer(internalClasses.user2.getId())).toBeNull();
            });
        });

        // Testing `findReadyFormats`
        describe('findReadyFormats', function() {
            it('should return empty array when no formats have enough players', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                const readyFormats = internalClasses.queueHandler.findReadyFormats();
                expect(readyFormats).toEqual([]);
            });

            it('should return formats with 2 or more players', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };
                const nextSetPreviewFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.NextSetPreview, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                // Add 2 players to Core
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user2,
                    deck: internalClasses.mockDeck2,
                    socket: internalClasses.socket2
                });

                // Add 1 player to NextSetPreview
                internalClasses.queueHandler.addPlayer(nextSetPreviewFormat, {
                    user: internalClasses.user3,
                    deck: internalClasses.mockDeck3,
                    socket: internalClasses.socket3
                });

                const readyFormats = internalClasses.queueHandler.findReadyFormats();
                expect(readyFormats.map((format) => format.LorcanaFormat)).toContain(internalClasses.LorcanaGameFormat.Core);
                expect(readyFormats.map((format) => format.LorcanaFormat)).not.toContain(internalClasses.LorcanaGameFormat.NextSetPreview);
            });

            it('should return multiple formats when multiple have enough players', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };
                const nextSetPreviewFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.NextSetPreview, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                // Add 2 players to Core
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user2,
                    deck: internalClasses.mockDeck2,
                    socket: internalClasses.socket2
                });

                // Add 2 players to NextSetPreview (different users)
                internalClasses.queueHandler.addPlayer(nextSetPreviewFormat, {
                    user: internalClasses.user3,
                    deck: internalClasses.mockDeck3,
                    socket: internalClasses.socket3
                });
                internalClasses.queueHandler.addPlayer(nextSetPreviewFormat, {
                    user: internalClasses.user4,
                    deck: internalClasses.mockDeck4,
                    socket: internalClasses.socket4
                });

                const readyFormats = internalClasses.queueHandler.findReadyFormats();
                expect(readyFormats.map((format) => format.LorcanaFormat)).toContain(internalClasses.LorcanaGameFormat.Core);
                expect(readyFormats.map((format) => format.LorcanaFormat)).toContain(internalClasses.LorcanaGameFormat.NextSetPreview);
                expect(readyFormats.length).toBe(2);
            });
        });

        // Testing `sendHeartbeat`
        describe('sendHeartbeat', function() {
            it('should send heartbeat to all connected players', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                // Create sockets with spy on send method
                const socket1Spy = spyOn(internalClasses.socket1, 'send');
                const socket2Spy = spyOn(internalClasses.socket2, 'send');

                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user2,
                    deck: internalClasses.mockDeck2,
                    socket: internalClasses.socket2
                });

                internalClasses.queueHandler.sendHeartbeat();

                expect(socket1Spy).toHaveBeenCalledWith('queueHeartbeat', jasmine.any(Number));
                expect(socket2Spy).toHaveBeenCalledWith('queueHeartbeat', jasmine.any(Number));
            });

            it('should not send heartbeat to waiting players', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                const socket1Spy = spyOn(internalClasses.socket1, 'send');

                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1
                });

                internalClasses.queueHandler.sendHeartbeat();

                // No socket calls should be made
                expect(socket1Spy).not.toHaveBeenCalled();
            });

            it('should handle multiple formats', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };
                const nextSetPreviewFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.NextSetPreview, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                const socket1Spy = spyOn(internalClasses.socket1, 'send');
                const socket2Spy = spyOn(internalClasses.socket2, 'send');

                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });
                internalClasses.queueHandler.addPlayer(nextSetPreviewFormat, {
                    user: internalClasses.user2,
                    deck: internalClasses.mockDeck2,
                    socket: internalClasses.socket2
                });

                internalClasses.queueHandler.sendHeartbeat();

                expect(socket1Spy).toHaveBeenCalledWith('queueHeartbeat', jasmine.any(Number));
                expect(socket2Spy).toHaveBeenCalledWith('queueHeartbeat', jasmine.any(Number));
            });
        });

        // Testing edge cases and integration scenarios
        describe('Integration scenarios', function() {
            it('should handle player reconnection flow', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                // Add player
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                // Disconnect player
                internalClasses.queueHandler.disconnectPlayer(internalClasses.user1.getId(), internalClasses.socket1.id);

                // Reconnect with new socket
                internalClasses.queueHandler.connectPlayer(internalClasses.user1.getId(), internalClasses.socket2);

                const foundPlayer = internalClasses.queueHandler.findPlayer(internalClasses.user1.getId());
                expect(foundPlayer?.player.state).toBe(internalClasses.QueuedPlayerState.Connected);
                expect(foundPlayer?.player.socket).toBe(internalClasses.socket2);
            });

            it('should handle format switching', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };
                const nextSetPreviewFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.NextSetPreview, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                // Add player to Core
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                // Switch to NextSetPreview
                internalClasses.queueHandler.addPlayer(nextSetPreviewFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                // Should only be in NextSetPreview format
                const foundPlayer = internalClasses.queueHandler.findPlayer(internalClasses.user1.getId());
                expect(foundPlayer?.format.LorcanaFormat).toBe(internalClasses.LorcanaGameFormat.NextSetPreview);
                expect(foundPlayer?.format.gamesToWinMode).toBe('bestOfOne');

                // Core should be empty
                const readyFormats = internalClasses.queueHandler.findReadyFormats();
                expect(readyFormats).not.toContain(internalClasses.LorcanaGameFormat.Core);
            });

            it('should handle multiple players in different states', function() {
                const { internalClasses } = contextRef;
                const coreFormat = { matchmakingType: internalClasses.MatchmakingType.Quick, LorcanaFormat: internalClasses.LorcanaGameFormat.Core, gamesToWinMode: internalClasses.GamesToWinMode.BestOfOne };

                // Connected player
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user1,
                    deck: internalClasses.mockDeck1,
                    socket: internalClasses.socket1
                });

                // Waiting player
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user2,
                    deck: internalClasses.mockDeck2
                });

                // Another connected player
                internalClasses.queueHandler.addPlayer(coreFormat, {
                    user: internalClasses.user3,
                    deck: internalClasses.mockDeck3,
                    socket: internalClasses.socket3
                });

                // Should have 2 ready players for matchmaking
                const readyFormats = internalClasses.queueHandler.findReadyFormats();
                expect(readyFormats.map((format) => format.LorcanaFormat)).toContain(internalClasses.LorcanaGameFormat.Core);

                // Should be able to get a match pair
                const pair = internalClasses.queueHandler.getNextMatchPair(coreFormat);
                expect(pair).toBeDefined();
                expect(pair?.length).toBe(2);

                // Remaining player should still be waiting
                const remainingPlayer = internalClasses.queueHandler.findPlayer(internalClasses.user2.getId());
                expect(remainingPlayer?.player.state).toBe(internalClasses.QueuedPlayerState.WaitingForConnection);
            });
        });
    });
});
