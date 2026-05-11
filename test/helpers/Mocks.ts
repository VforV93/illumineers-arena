import Socket from '../../server/socket';
import sinon from 'sinon';
import { User } from '../../server/utils/user/User';
import { Deck } from '../../server/utils/deck/Deck';
import { CardDataGetter } from '../../server/utils/cardData/CardDataGetter';
import type { IDecklistInternal, IInternalCardEntry } from '../../server/utils/deck/DeckInterfaces';
import type { ICardDataJson, ICardMapJson, IConstructedLegalityCardMapJson } from '../../server/utils/cardData/CardDataInterfaces';
import { Rarity, CardType, InkColor } from '../../server/game/core/Constants';
import { Role } from '../../server/utils/RoleUtils';
import {
    mergeStoredPreferencesWithDefaults,
    type EffectiveUserPreferences,
} from '../../server/utils/user/defaultUserPreferences';

export class MockUser extends User {
    public id: string;
    public username: string;

    public constructor(id: string, username: string = 'Test User') {
        super();
        this.id = id;
        this.username = username;
    }

    public override isAuthenticatedUser(): boolean {
        return true;
    }

    public override isDevTestUser(): boolean {
        return true;
    }

    public override getId(): string {
        return this.id;
    }

    public override getUsername(): string {
        return this.username;
    }

    public override getShowWelcomeMessage(): boolean {
        return true;
    }

    public override getPreferences(): EffectiveUserPreferences {
        return mergeStoredPreferencesWithDefaults(
            {
                sound: {
                    muteAllSound: false,
                    muteCardAndButtonClickSound: false,
                    muteChatSound: false,
                    muteYourTurn: false,
                    muteOpponentFoundSound: false,
                },
            },
            Role.Common
        );
    }

    public override toJSON(): Record<string, any> {
        return {
            id: this.getId(),
            username: this.getUsername(),
            isAuthenticated: this.isAuthenticatedUser(),
            preferences: this.getPreferences(),
        };
    }

    public override needsUsernameChange(): boolean {
        return false;
    }

    public override getModeration(): any {
        return null;
    }

    public override getRole(): Role {
        return Role.Common;
    }

    public override getCreatedAt(): string {
        return '2026-01-01T00:00:00.000Z';
    }
}

export class MockSocket extends Socket {
    private _id: string;
    private _channels = new Set<string>();
    private _eventListeners = new Map<string, ((...args: any[]) => void)[]>();

    public constructor(id: string, user?: MockUser) {
        // Create a mock socket object
        const mockSocketObj = {
            id: id,
            data: { user: user },
            request: { user: user },
            on: sinon.stub().callsFake(async (event: string, callback: (...args: any[]) => void) => {
                // if (!this._eventListeners.has(event)) {
                //     this._eventListeners.set(event, []);
                // }
                // const listeners = this._eventListeners.get(event);
                // if (listeners) {
                //     listeners.push(callback);
                // }
                await callback('aaa');
            }),
            removeAllListeners: (event: string) => {
                this._eventListeners.delete(event);
            },
            eventNames: () => Array.from(this._eventListeners.keys()),
            join: (channelName: string) => {
                this._channels.add(channelName);
            },
            leave: (channelName: string) => {
                this._channels.delete(channelName);
            },
            emit: (message: string, ...args: any[]) => {
                // Mock implementation - do nothing
            },
            disconnect: () => {
                // Mock implementation - do nothing
            }
        };

        super(mockSocketObj);

        this._id = id;
    }

    public override get id(): string {
        return this._id;
    }

    public override removeEventsListeners(events: string[]): void {
        events.forEach((event) => {
            this._eventListeners.delete(event);
        });
    }

    public override registerEvent(event: string, callback: (...args: any[]) => void): void {
        this.socket.on(event, callback);
    }

    public override eventContainsListener(event: string): boolean {
        return this._eventListeners.has(event);
    }

    public override joinChannel(channelName: string): void {
        this._channels.add(channelName);
    }

    public override leaveChannel(channelName: string): void {
        this._channels.delete(channelName);
    }

    public override send(message: string, ...args: any[]): void {
        // Mock implementation - do nothing
    }

    public override disconnect(): void {
        // Mock implementation - do nothing
    }

    public override async onSocketEvent(callback: (...args: any[]) => void, ...args: any[]): Promise<void> {
        if (!this.user) {
            return;
        }

        try {
            await callback(this, ...args);
        } catch (err) {
            // Mock logger - do nothing
        }
    }

    public override onAuthenticate(token: string): void {
        // Mock implementation - do nothing
    }

    public override onDisconnect(reason: string): void {
        this.emit('disconnect', this, reason);
    }

    public override onError(err: any): void {
        // Mock logger - do nothing
    }

    // Helper methods for testing
    public getChannels(): string[] {
        return Array.from(this._channels);
    }

    public getEventListeners(event: string): ((...args: any[]) => void)[] {
        return this._eventListeners.get(event) || [];
    }

    public clearEventListeners(): void {
        this._eventListeners.clear();
    }
}

class MockCardDataGetter extends CardDataGetter {
    public constructor() {
        const mockCardMapJson: ICardMapJson = [
            { id: 'mock-card-1', name: 'Mock Card 1', internal_name: 'Mock Card 1', ink_cost: 1, type: CardType.Character },
            { id: 'mock-card-2', name: 'Mock Card 2', internal_name: 'Mock Card 2', ink_cost: 2, type: CardType.Character }
        ];
        const mockConstructedLegalityCardMapJson: IConstructedLegalityCardMapJson = [
            { id: 'mock-card-1', internal_name: 'Mock Card 1', ids: ['mock-card-1'] },
            { id: 'mock-card-2', internal_name: 'Mock Card 2', ids: ['mock-card-2'] }
        ];
        const mockPlayableCardTitles = ['Mock Card 1', 'Mock Card 2'];
        const mockSetCodeMap = { MOCK001: 'mock-card-1', MOCK002: 'mock-card-2' };
        const mockCardRarityMapJson = [];

        super(mockCardMapJson, mockConstructedLegalityCardMapJson, mockPlayableCardTitles, mockSetCodeMap, mockCardRarityMapJson);
    }

    protected getCardInternalAsync(relativePath: string): Promise<ICardDataJson> {
        return Promise.resolve({
            id: 'mock-card',
            name: 'Mock Card',
            type: CardType.Character,
            ink_cost: 1,
            ink_convertible: true,
            ink_colors: [InkColor.Amber],
            strength: 1,
            willpower: 1,
            rules_text: 'Mock card rules',
            flavor_text: 'Mock card flavor',
            rarity: Rarity.Common,
            set_id: { set: 'mock-set', number: 1 },
            internal_name: 'Mock Card'
        });
    }

    protected getRelativePathFromInternalName(internalName: string): string {
        return `mock/path/${internalName}.json`;
    }
}

export class MockDeck extends Deck {
    private mockDecklist: IDecklistInternal;
    private mockCardDataGetter: MockCardDataGetter;

    public constructor(deckId?: string, mockCards: IInternalCardEntry[] = []) {
        const mockDecklist: IDecklistInternal = {
            deckID: deckId || 'mock-deck-id',
            deck: mockCards
        };

        const mockCardDataGetter = new MockCardDataGetter();

        super(mockDecklist, mockCardDataGetter);

        this.mockDecklist = mockDecklist;
        this.mockCardDataGetter = mockCardDataGetter;
    }

    public getMockDecklist(): IDecklistInternal {
        return this.mockDecklist;
    }

    public getMockCardDataGetter(): MockCardDataGetter {
        return this.mockCardDataGetter;
    }
}