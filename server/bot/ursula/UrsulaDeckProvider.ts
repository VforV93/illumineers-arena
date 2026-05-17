import type { IDecklistInternal, IInternalCardEntry } from '../../utils/deck/DeckInterfaces';

function card(id: string, internalName: string, count: number, cost: number, type: string): IInternalCardEntry {
    return { id, internalName, count, cost, type };
}

/**
 * Ursula's fixed deck for "Illumineer's Quest – Deep Trouble".
 *
 * PLACEHOLDER: this is currently a copy of the Scar bot deck so the engine + UI can be
 * built and exercised end-to-end. Replace with the real 48-card Deep Trouble deck
 * (16 Characters / 15 Actions / 3 Items, incl. 4x Ursula's Contract, Hexwell Crown,
 * Stolen Trident) once those card IDs are available in the project's card database.
 *
 * The Stolen Trident is intended to enter play face-up at game start via SetPhase
 * rather than from this deck — handle that wiring separately.
 */
const URSULA_DEEP_TROUBLE_DECK: IDecklistInternal = {
    deckID: 'ursula_deep_trouble',
    deck: [
        card('106_WHI', 'tinker bell_fancy footwork', 4, 1, 'Character'),
        card('131_ARI', 'toby_dogged companion', 2, 1, 'Character'),
        card('111_WSP', 'liquidator_iced over', 4, 2, 'Character'),
        card('104_WSP', 'scrooge mcduck_ghostly ebenezer', 4, 2, 'Character'),
        card('13_WSP', 'grandmother willow_ancient advisor', 4, 2, 'Character'),
        card('134_WSP', 'scrooge\'s counting house_ebenezer\'s office', 4, 2, 'Location'),
        card('28_WHI', 'della\'s moon lullaby', 4, 2, 'Song'),
        card('31_WHI', 'webby\'s diary', 4, 3, 'Item'),
        card('123_WHI', 'aladdin_barreling through', 4, 3, 'Character'),
        card('29_WHI', 'the horseman strikes!', 4, 3, 'Action'),
        card('31_ROF', 'world\'s greatest criminal mind', 2, 3, 'Song'),
        card('32_WSP', 'ohana means family', 4, 3, 'Action'),
        card('125_WHI', 'the headless horseman_terror of sleepy hollow', 4, 5, 'Character'),
        card('123_WSP', 'elsa_ice artisan', 2, 6, 'Character'),
        card('124_AZS', 'maui_half-shark', 4, 6, 'Character'),
        card('113_TFC', 'maleficent_monstrous dragon', 4, 9, 'Character'),
        card('28_WSP', 'raging storm', 2, 8, 'Action'),
    ],
};

export function getUrsulaDeepTroubleDeck(): IDecklistInternal {
    return URSULA_DEEP_TROUBLE_DECK;
}

/**
 * Ursula's draw-count progression by player count and her current lore total. Thresholds are sticky
 * (once reached, do not drop back even if her lore decreases). Source: published rules.
 */
export function ursulaDrawCount(playerCount: number, ursulaLore: number, peakLore: number): number {
    const lore = Math.max(ursulaLore, peakLore);
    switch (playerCount) {
        case 1: return lore >= 20 ? 3 : 2;
        case 2: return lore >= 30 ? 4 : lore >= 10 ? 3 : 2;
        case 3: return lore >= 20 ? 4 : 3;
        case 4: return lore >= 30 ? 4 : lore >= 10 ? 4 : 3;
        default: return 2;
    }
}
