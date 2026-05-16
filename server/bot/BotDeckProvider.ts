import type { IDecklistInternal, IInternalCardEntry } from '../utils/deck/DeckInterfaces';

function card(id: string, internalName: string, count: number, cost: number, type: string): IInternalCardEntry {
    return { id, internalName, count, cost, type };
}

// Ursula — Amber/Amethyst midrange, questing-focused (Pocahontas package)
const URSULA_DECK: IDecklistInternal = {
    deckID: 'bot_ursula-deck1',
    deck: [
        card('45_JAF', 'palace guard_spectral sentry', 4, 1, 'Character'),
        card('16_SSK', 'daisy duck_donald\'s date', 4, 1, 'Character'),
        card('52_JAF', 'royal guard_octopus soldier', 2, 1, 'Character'),
        card('49_AZS', 'diablo_obedient raven', 4, 1, 'Character'),
        card('66_WHI', 'junior woodchuck guidebook', 4, 2, 'Item'),
        card('19_WHI', 'mowgli_man cub', 4, 2, 'Character'),
        card('55_WSP', 'christopher robin_joining the fun', 4, 2, 'Character'),
        card('13_WSP', 'grandmother willow_ancient advisor', 4, 2, 'Character'),
        card('62_SSK', 'gathering knowledge and wisdom', 4, 2, 'Action'),
        card('42_WSP', 'pocahontas_following the wind', 4, 2, 'Character'),
        card('2_AZS', 'lilo_escape artist', 4, 2, 'Character'),
        card('48_ARI', 'honeymaren_northuldra guide', 4, 2, 'Character'),
        card('20_WSP', 'nani_stage manager', 3, 3, 'Character'),
        card('11_JAF', 'lady_family dog', 4, 3, 'Character'),
        card('8_WSP', 'pocahontas_finding the way', 1, 3, 'Character'),
        card('40_AZS', 'the white rose_jewel of the garden', 2, 3, 'Character'),
        card('31_WSP', 'wisdom of the willow', 1, 4, 'Action'),
        card('22_WSP', 'pocahontas_peacekeeper', 3, 5, 'Character'),
    ],
};

// Scar — Amber/Ruby control-midrange, removal and big threats
const SCAR_DECK: IDecklistInternal = {
    deckID: 'bot_scar-deck1',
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

// The Queen — Amber/Emerald midrange with Lady–Tramp synergies and the namesake threat
const QUEEN_DECK: IDecklistInternal = {
    deckID: 'bot_the_queen-deck1',
    deck: [
        card('76_SSK', 'merryweather_good fairy', 3, 1, 'Character'),
        card('33_JAF', 'lady_decisive dog', 4, 1, 'Character'),
        card('110_ARI', 'tramp_enterprising dog', 4, 2, 'Character'),
        card('20_WSP', 'nani_stage manager', 4, 3, 'Character'),
        card('23_WIL', 'the prince_searching for his love', 4, 1, 'Character'),
        card('22_WIL', 'dale_ready for his shot', 4, 4, 'Character'),
        card('16_SSK', 'daisy duck_donald\'s date', 4, 1, 'Character'),
        card('93_WHI', 'webby vanderquack_junior prospector', 4, 4, 'Character'),
        card('69_WSP', 'mulan_resourceful recruit', 4, 2, 'Character'),
        card('28_ARI', 'lady_miss park avenue', 4, 5, 'Character'),
        card('70_INK', 'cursed merfolk_ursula\'s handiwork', 4, 1, 'Character'),
        card('7_WHI', 'eilonwy_princess of llyr', 3, 1, 'Character'),
        card('73_WHI', 'webby vanderquack_mystery enthusiast', 4, 1, 'Character'),
        card('32_WSP', 'ohana means family', 2, 3, 'Action'),
        card('90_SSK', 'clarabelle_contented wallflower', 4, 3, 'Character'),
        card('90_WIL', 'the queen_devious disguise', 4, 4, 'Character'),
    ],
};

export const BOT_DECK_COLORS: Record<string, string[]> = {
    'bot_ursula-deck1': ['amber', 'amethyst'],
    'bot_scar-deck1': ['amber', 'ruby'],
    'bot_the_queen-deck1': ['amber', 'emerald'],
};

export interface IBotOpponentConfig {
    name: string;
}

const BOT_OPPONENTS: IBotOpponentConfig[] = [
    { name: 'Ursula' },
    { name: 'Scar' },
    { name: 'The Queen' },
];

export function getBotOpponents(): IBotOpponentConfig[] {
    return BOT_OPPONENTS;
}

export function getDeckByName(name: string): IDecklistInternal {
    if (name === 'Scar') {
        return SCAR_DECK;
    }
    if (name === 'The Queen') {
        return QUEEN_DECK;
    }
    return URSULA_DECK;
}
