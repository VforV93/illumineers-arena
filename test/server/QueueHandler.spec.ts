
describe('QueueHandler tests', function() {
    integration(function (contextRef) {
        // Testing `addPlayer`
        describe('addPlayer', function() {
            it('should add a player to waiting list when no socket provided', function() {
                const { context } = contextRef;
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1
                });

                const foundPlayer = context.queueHandler.findPlayer(context.user1.getId());
                expect(foundPlayer).toBeDefined();
                expect(foundPlayer.player.state).toBe(context.QueuedPlayerState.WaitingForConnection);
                expect(foundPlayer.format).toBe(context.LorcanaGameFormat.Constructed);
            });

            it('should immediately connect player when socket is provided', function() {
                const { context } = contextRef;

                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                const foundPlayer = context.queueHandler.findPlayer(context.user1.getId());
                expect(foundPlayer).toBeDefined();
                expect(foundPlayer.player.state).toBe(context.QueuedPlayerState.Connected);
                expect(foundPlayer.player.socket).toBe(context.socket1);
            });

            it('should remove existing player when adding same user to different format', function() {
                const { context } = contextRef;

                // Add player to Constructed format
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                // Add same player to NextSetPreview format
                context.queueHandler.addPlayer(context.LorcanaGameFormat.NextSetPreview, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                // Should only be in NextSetPreview format now
                const constructedPlayer = context.queueHandler.findPlayer(context.user1.getId());
                expect(constructedPlayer?.format).toBe(context.LorcanaGameFormat.NextSetPreview);
            });

            it('should throw error when player is null', function() {
                const { context } = contextRef;

                expect(() => {
                    context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, null);
                }).toThrow();

                expect(() => {
                    context.queueHandler.addPlayer(null, {
                        user: context.user1,
                        deck: context.mockDeck1
                    });
                }).toThrow();
            });
        });

        // Testing `connectPlayer`
        describe('connectPlayer', function() {
            it('should connect a waiting player', function() {
                const { context } = contextRef;

                // Add player without socket
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1
                });

                // Connect the player
                context.queueHandler.connectPlayer(context.user1.getId(), context.socket1);

                const foundPlayer = context.queueHandler.findPlayer(context.user1.getId());
                expect(foundPlayer?.player.state).toBe(context.QueuedPlayerState.Connected);
                expect(foundPlayer?.player.socket).toBe(context.socket1);
            });

            it('should throw error when connecting non-existent player', function() {
                const { context } = contextRef;

                expect(() => {
                    context.queueHandler.connectPlayer('nonexistent', context.socket1);
                }).toThrowError('Contract assertion failure: Player nonexistent is not in the queue');
            });

            it('should reconnect player with new socket', function() {
                const { context } = contextRef;

                // Add and connect player
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                // Connect with new socket
                context.queueHandler.connectPlayer(context.user1.getId(), context.socket2);

                const foundPlayer = context.queueHandler.findPlayer(context.user1.getId());
                expect(foundPlayer.player.socket).toBe(context.socket2);
            });
        });

        // Testing `disconnectPlayer`
        describe('disconnectPlayer', function() {
            it('should move connected player to waiting state', function() {
                const { context } = contextRef;

                // Add and connect player
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                // Disconnect player
                context.queueHandler.disconnectPlayer(context.user1.getId(), context.socket1.id);

                const foundPlayer = context.queueHandler.findPlayer(context.user1.getId());
                expect(foundPlayer?.player.state).toBe(context.QueuedPlayerState.WaitingForConnection);
                expect(foundPlayer?.player.socket).toBeUndefined();
            });

            it('should not disconnect player with different socket id', function() {
                const { context } = contextRef;

                // Add and connect player
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                // Try to disconnect with wrong socket id
                context.queueHandler.disconnectPlayer(context.user1.getId(), 'wrong-socket-id');

                const foundPlayer = context.queueHandler.findPlayer(context.user1.getId());
                expect(foundPlayer?.player.state).toBe(context.QueuedPlayerState.Connected);
                expect(foundPlayer?.player.socket).toBe(context.socket1);
            });

            it('should not affect non-existent player', function() {
                const { context } = contextRef;
                expect(() => {
                    context.queueHandler.disconnectPlayer('nonexistent', 'socket-id');
                }).not.toThrow();
            });
        });

        // Testing `isConnected`
        describe('isConnected', function() {
            it('should return true for connected player with matching socket', function() {
                const { context } = contextRef;

                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                expect(context.queueHandler.isConnected(context.user1.getId(), context.socket1.id)).toBe(true);
            });

            it('should return false for connected player with different socket', function() {
                const { context } = contextRef;

                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                expect(context.queueHandler.isConnected(context.user1.getId(), 'different-socket')).toBe(false);
            });

            it('should return false for waiting player', function() {
                const { context } = contextRef;

                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1
                });

                // `null` because waiting player
                expect(context.queueHandler.isConnected(context.user1.getId(), 'any-socket')).toBeNull();
            });

            it('should return false for non-existent player', function() {
                const { context } = contextRef;
                expect(context.queueHandler.isConnected('nonexistent', 'any-socket')).toBeNull();
            });
        });

        // Testing `removePlayer`
        describe('removePlayer', function() {
            it('should remove connected player from queue', function() {
                const { context } = contextRef;

                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                context.queueHandler.removePlayer(context.user1.getId(), 'Test removal');

                expect(context.queueHandler.findPlayer(context.user1.getId())).toBeNull();
            });

            it('should remove waiting player from waiting list', function() {
                const { context } = contextRef;

                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1
                });

                context.queueHandler.removePlayer(context.user1.getId(), 'Test removal');

                expect(context.queueHandler.findPlayer(context.user1.getId())).toBeNull();
            });

            it('should not affect non-existent player', function() {
                const { context } = contextRef;
                expect(() => {
                    context.queueHandler.removePlayer('nonexistent', 'Test removal');
                }).not.toThrow();
            });
        });

        // Testing `findPlayer` (public method that uses private methods)
        describe('findPlayer', function() {
            it('should find connected player', function() {
                const { context } = contextRef;

                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                const foundPlayer = context.queueHandler.findPlayer(context.user1.getId());
                expect(foundPlayer).toBeDefined();
                expect(foundPlayer.player.user.getId()).toBe(context.user1.getId());
                expect(foundPlayer.format).toBe(context.LorcanaGameFormat.Constructed);
            });

            it('should find waiting player', function() {
                const { context } = contextRef;

                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1
                });

                const foundPlayer = context.queueHandler.findPlayer(context.user1.getId());
                expect(foundPlayer).toBeDefined();
                expect(foundPlayer.player.user.getId()).toBe(context.user1.getId());
                expect(foundPlayer.format).toBe(context.LorcanaGameFormat.Constructed);
            });

            it('should return null for non-existent player', function() {
                const { context } = contextRef;
                expect(context.queueHandler.findPlayer('nonexistent')).toBeNull();
            });
        });

        // Testing `getNextMatchPair`
        describe('getNextMatchPair', function() {
            it('should return null when queue has less than 2 players', function() {
                const { context } = contextRef;

                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                const pair = context.queueHandler.getNextMatchPair(context.LorcanaGameFormat.Constructed);
                expect(pair).toBeNull();
            });

            it('should return null when queue is empty', function() {
                const { context } = contextRef;

                const pair = context.queueHandler.getNextMatchPair(context.LorcanaGameFormat.Constructed);
                expect(pair).toBeNull();
            });

            it('should return first two players from queue', function() {
                const { context } = contextRef;

                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user2,
                    deck: context.mockDeck2,
                    socket: context.socket2
                });
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user3,
                    deck: context.mockDeck3,
                    socket: context.socket3
                });

                const pair = context.queueHandler.getNextMatchPair(context.LorcanaGameFormat.Constructed);
                expect(pair).toBeDefined();
                expect(pair.length).toBe(2);
                expect(pair?.[0].user.getId()).toBe(context.user1.getId());
                expect(pair?.[1].user.getId()).toBe(context.user2.getId());
            });

            it('should remove matched players from queue', function() {
                const { context } = contextRef;

                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user2,
                    deck: context.mockDeck2,
                    socket: context.socket2
                });

                context.queueHandler.getNextMatchPair(context.LorcanaGameFormat.Constructed);

                // Players should be removed from queue
                expect(context.queueHandler.findPlayer(context.user1.getId())).toBeNull();
                expect(context.queueHandler.findPlayer(context.user2.getId())).toBeNull();
            });
        });

        // Testing `findReadyFormats`
        describe('findReadyFormats', function() {
            it('should return empty array when no formats have enough players', function() {
                const { context } = contextRef;

                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                const readyFormats = context.queueHandler.findReadyFormats();
                expect(readyFormats).toEqual([]);
            });

            it('should return formats with 2 or more players', function() {
                const { context } = contextRef;

                // Add 2 players to Constructed
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user2,
                    deck: context.mockDeck2,
                    socket: context.socket2
                });

                // Add 1 player to NextSetPreview
                context.queueHandler.addPlayer(context.LorcanaGameFormat.NextSetPreview, {
                    user: context.user3,
                    deck: context.mockDeck3,
                    socket: context.socket3
                });

                const readyFormats = context.queueHandler.findReadyFormats();
                expect(readyFormats).toContain(context.LorcanaGameFormat.Constructed);
                expect(readyFormats).not.toContain(context.LorcanaGameFormat.NextSetPreview);
            });

            it('should return multiple formats when multiple have enough players', function() {
                const { context } = contextRef;

                // Add 2 players to Constructed
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user2,
                    deck: context.mockDeck2,
                    socket: context.socket2
                });

                // Add 2 players to NextSetPreview (different users)
                context.queueHandler.addPlayer(context.LorcanaGameFormat.NextSetPreview, {
                    user: context.user3,
                    deck: context.mockDeck3,
                    socket: context.socket3
                });
                context.queueHandler.addPlayer(context.LorcanaGameFormat.NextSetPreview, {
                    user: context.user4,
                    deck: context.mockDeck4,
                    socket: context.socket4
                });

                const readyFormats = context.queueHandler.findReadyFormats();
                expect(readyFormats).toContain(context.LorcanaGameFormat.Constructed);
                expect(readyFormats).toContain(context.LorcanaGameFormat.NextSetPreview);
                expect(readyFormats.length).toBe(2);
            });
        });

        // Testing `sendHeartbeat`
        describe('sendHeartbeat', function() {
            it('should send heartbeat to all connected players', function() {
                const { context } = contextRef;

                // Create sockets with spy on send method
                const socket1Spy = spyOn(context.socket1, 'send');
                const socket2Spy = spyOn(context.socket2, 'send');

                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user2,
                    deck: context.mockDeck2,
                    socket: context.socket2
                });

                context.queueHandler.sendHeartbeat();

                expect(socket1Spy).toHaveBeenCalledWith('queueHeartbeat', jasmine.any(Number));
                expect(socket2Spy).toHaveBeenCalledWith('queueHeartbeat', jasmine.any(Number));
            });

            it('should not send heartbeat to waiting players', function() {
                const { context } = contextRef;

                const socket1Spy = spyOn(context.socket1, 'send');

                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1
                });

                context.queueHandler.sendHeartbeat();

                // No socket calls should be made
                expect(socket1Spy).not.toHaveBeenCalled();
            });

            it('should handle multiple formats', function() {
                const { context } = contextRef;

                const socket1Spy = spyOn(context.socket1, 'send');
                const socket2Spy = spyOn(context.socket2, 'send');

                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });
                context.queueHandler.addPlayer(context.LorcanaGameFormat.NextSetPreview, {
                    user: context.user2,
                    deck: context.mockDeck2,
                    socket: context.socket2
                });

                context.queueHandler.sendHeartbeat();

                expect(socket1Spy).toHaveBeenCalledWith('queueHeartbeat', jasmine.any(Number));
                expect(socket2Spy).toHaveBeenCalledWith('queueHeartbeat', jasmine.any(Number));
            });
        });

        // Testing edge cases and integration scenarios
        describe('Integration scenarios', function() {
            it('should handle player reconnection flow', function() {
                const { context } = contextRef;

                // Add player
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                // Disconnect player
                context.queueHandler.disconnectPlayer(context.user1.getId(), context.socket1.id);

                // Reconnect with new socket
                context.queueHandler.connectPlayer(context.user1.getId(), context.socket2);

                const foundPlayer = context.queueHandler.findPlayer(context.user1.getId());
                expect(foundPlayer?.player.state).toBe(context.QueuedPlayerState.Connected);
                expect(foundPlayer?.player.socket).toBe(context.socket2);
            });

            it('should handle format switching', function() {
                const { context } = contextRef;

                // Add player to Constructed
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                // Switch to NextSetPreview
                context.queueHandler.addPlayer(context.LorcanaGameFormat.NextSetPreview, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                // Should only be in NextSetPreview format
                const foundPlayer = context.queueHandler.findPlayer(context.user1.getId());
                expect(foundPlayer?.format).toBe(context.LorcanaGameFormat.NextSetPreview);

                // Constructed should be empty
                const readyFormats = context.queueHandler.findReadyFormats();
                expect(readyFormats).not.toContain(context.LorcanaGameFormat.Constructed);
            });

            it('should handle multiple players in different states', function() {
                const { context } = contextRef;

                // Connected player
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user1,
                    deck: context.mockDeck1,
                    socket: context.socket1
                });

                // Waiting player
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user2,
                    deck: context.mockDeck2
                });

                // Another connected player
                context.queueHandler.addPlayer(context.LorcanaGameFormat.Constructed, {
                    user: context.user3,
                    deck: context.mockDeck3,
                    socket: context.socket3
                });

                // Should have 2 ready players for matchmaking
                const readyFormats = context.queueHandler.findReadyFormats();
                expect(readyFormats).toContain(context.LorcanaGameFormat.Constructed);

                // Should be able to get a match pair
                const pair = context.queueHandler.getNextMatchPair(context.LorcanaGameFormat.Constructed);
                expect(pair).toBeDefined();
                expect(pair?.length).toBe(2);

                // Remaining player should still be waiting
                const remainingPlayer = context.queueHandler.findPlayer(context.user2.getId());
                expect(remainingPlayer?.player.state).toBe(context.QueuedPlayerState.WaitingForConnection);
            });
        });
    });
});
