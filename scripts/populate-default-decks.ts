import { MongoClient } from 'mongodb';
import process from 'process';

// Declarations to avoid TS errors when Node types are not available in this context
/* eslint-disable @typescript-eslint/no-explicit-any */
declare const require: any;
declare const module: any;
/* eslint-enable @typescript-eslint/no-explicit-any */
import { v4 as uuid } from 'uuid';
import type { IDeckDataEntity } from '../server/services/MongoDBInterfaces';
import { getDeckByName, BOT_DECK_COLORS } from '../server/bot/BotDeckProvider';

// Mock deck data from mock.ts. setCode is the SetCodeMap key (e.g. TFC, SSK) for built-in deck section grouping.
const MOCK_STORED_DECKS = [
    {
        name: 'Vincent Desiderio',
        favourite: true,
        deckID: 'mock-deck-alpha',
        source: 'Lorcana',
        setCode: 'OTHERS',
        deckJSON: [
            {
                id: '44_SSK',
                internal_name: 'madam mim_elephant',
                count: 2,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '48_SSK',
                internal_name: 'elsa_the fifth spirit',
                count: 4,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '59_SSK',
                internal_name: 'hypnotic strength',
                count: 2,
                ink_colors: ['amethyst'],
                type: 'action'
            },
            {
                id: '191_SSK',
                internal_name: 'happy_lively knight',
                count: 3,
                ink_colors: ['steel'],
                type: 'character'
            },
            {
                id: '193_SSK',
                internal_name: 'doc_bold knight',
                count: 3,
                ink_colors: ['steel'],
                type: 'character'
            },
            {
                id: '195_SSK',
                internal_name: 'pete_games referee',
                count: 3,
                ink_colors: ['steel'],
                type: 'character'
            },
            {
                id: '56_AZS',
                internal_name: 'yzma_conniving chemist',
                count: 4,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '49_AZS',
                internal_name: 'diablo_obedient raven',
                count: 3,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '175_AZS',
                internal_name: 'mr. smee_steadfast mate',
                count: 2,
                ink_colors: ['steel'],
                type: 'character'
            },
            {
                id: '40_AZS',
                internal_name: 'the white rose_jewel of the garden',
                count: 2,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '53_AZS',
                internal_name: 'genie_wish fulfilled',
                count: 4,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '191_AZS',
                internal_name: 'calhoun_marine sergeant',
                count: 3,
                ink_colors: ['steel'],
                type: 'character'
            },
            {
                id: '57_ARI',
                internal_name: 'giant cobra_ghostly serpent',
                count: 4,
                ink_colors: ['amethyst', 'steel'],
                type: 'character'
            },
            {
                id: '190_ARI',
                internal_name: 'jafar_aspiring ruler',
                count: 1,
                ink_colors: ['steel'],
                type: 'character'
            },
            {
                id: '174_TFC',
                internal_name: 'captain hook_forceful duelist',
                count: 4,
                ink_colors: ['steel'],
                type: 'character'
            },
            {
                id: '189_JAF',
                internal_name: 'genie_satisfied dragon',
                count: 4,
                ink_colors: ['steel'],
                type: 'character'
            },
            {
                id: '201_ROF',
                internal_name: 'strength of a raging fire',
                count: 4,
                ink_colors: ['steel'],
                type: 'song'
            },
            {
                id: '36_URS',
                internal_name: 'belle_accomplished mystic',
                count: 2,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '45_FAB',
                internal_name: 'dumbo_ninth wonder of the universe',
                count: 4,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '184_ROF',
                internal_name: 'jafar_royal vizier',
                count: 1,
                ink_colors: ['steel'],
                type: 'character'
            },
            {
                id: '197_TFC',
                internal_name: 'fire the cannons!',
                count: 2,
                ink_colors: ['steel'],
                type: 'action'
            }
        ],
        ink_colors: ['steel', 'amethyst']
    },
    {
        name: 'Luckas Marcelin',
        favourite: true,
        deckID: 'mock-deck-beta',
        source: 'Lorcana',
        setCode: 'OTHERS',
        deckJSON: [
            {
                id: '153_SSK',
                internal_name: 'basil_practiced detective',
                count: 3,
                ink_colors: ['sapphire'],
                type: 'character'
            },
            {
                id: '36_URS',
                internal_name: 'belle_accomplished mystic',
                count: 4,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '45_FAB',
                internal_name: 'dumbo_ninth wonder of the universe',
                count: 4,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '42_TFC',
                internal_name: 'elsa_spirit of winter',
                count: 1,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '48_SSK',
                internal_name: 'elsa_the fifth spirit',
                count: 4,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '53_AZS',
                internal_name: 'genie_wish fulfilled',
                count: 4,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '147_TFC',
                internal_name: 'hades_infernal schemer',
                count: 4,
                ink_colors: ['sapphire'],
                type: 'character'
            },
            {
                id: '49_ARI',
                internal_name: 'iago_giant spectral parrot',
                count: 4,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '44_SSK',
                internal_name: 'madam mim_elephant',
                count: 2,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '64_JAF',
                internal_name: 'monstro_infamous whale',
                count: 2,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '54_INK',
                internal_name: 'rafiki_mystical fighter',
                count: 3,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '56_URS',
                internal_name: 'tick-tock_ever-present pursuer',
                count: 2,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '157_SSK',
                internal_name: 'tipo_growing son',
                count: 4,
                ink_colors: ['sapphire'],
                type: 'character'
            },
            {
                id: '44_FAB',
                internal_name: 'ursula_voice stealer',
                count: 2,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '162_URS',
                internal_name: 'dig a little deeper',
                count: 1,
                ink_colors: ['sapphire'],
                type: 'song'
            },
            {
                id: '60_SSK',
                internal_name: 'finders keepers',
                count: 2,
                ink_colors: ['amethyst'],
                type: 'action'
            },
            {
                id: '59_SSK',
                internal_name: 'hypnotic strength',
                count: 3,
                ink_colors: ['amethyst'],
                type: 'action'
            },
            {
                id: '81_JAF',
                internal_name: 'into the unknown',
                count: 4,
                ink_colors: ['amethyst', 'sapphire'],
                type: 'song'
            },
            {
                id: '80_ARI',
                internal_name: 'magical maneuvers',
                count: 1,
                ink_colors: ['amethyst'],
                type: 'action'
            },
            {
                id: '164_TFC',
                internal_name: 'one jump ahead',
                count: 1,
                ink_colors: ['sapphire'],
                type: 'song'
            },
            {
                id: '163_AZS',
                internal_name: 'sail the azurite sea',
                count: 4,
                ink_colors: ['sapphire'],
                type: 'action'
            },
            {
                id: '61_URS',
                internal_name: 'second star to the right',
                count: 1,
                ink_colors: ['amethyst'],
                type: 'song'
            }
        ],
        ink_colors: ['sapphire', 'amethyst']
    },
    // Fabled and Whispers in the Well starter built-in decks
    {
        name: 'Fabled B',
        favourite: false,
        deckID: 'builtin-FAB-b',
        source: 'Lorcana',
        setCode: 'FAB',
        deckJSON: [
            { id: '6_FAB', internal_name: 'aurora_holding court', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '20_ROF', internal_name: 'rapunzel_sunshine', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '13_URS', internal_name: 'julieta madrigal_excellent cook', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '15_ROF', internal_name: 'mulan_free spirit', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '3_URS', internal_name: 'ariel_singing mermaid', count: 1, ink_colors: ['amber'], type: 'character' },
            { id: '3_TFC', internal_name: 'cinderella_gentle and kind', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '12_INK', internal_name: 'nani_protective sister', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '4_FAB', internal_name: 'beast_gracious prince', count: 1, ink_colors: ['amber'], type: 'character' },
            { id: '20_URS', internal_name: 'pluto_rescue dog', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '31_ROF', internal_name: 'world\'s greatest criminal mind', count: 2, ink_colors: ['amber'], type: 'song' },
            { id: '25_TFC', internal_name: 'be our guest', count: 3, ink_colors: ['amber'], type: 'song' },
            { id: '29_URS', internal_name: 'lost in the woods', count: 2, ink_colors: ['amber'], type: 'song' },
            { id: '28_URS', internal_name: 'look at this family', count: 1, ink_colors: ['amber'], type: 'song' },
            { id: '151_ROF', internal_name: 'jasmine_heir of agrabah', count: 3, ink_colors: ['sapphire'], type: 'character' },
            { id: '141_URS', internal_name: 'aurora_tranquil princess', count: 3, ink_colors: ['sapphire'], type: 'character' },
            { id: '140_TFC', internal_name: 'aurora_regal princess', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '144_ROF', internal_name: 'cruella de vil_fashionable cruiser', count: 3, ink_colors: ['sapphire'], type: 'character' },
            { id: '146_URS', internal_name: 'hans_noble scoundrel', count: 3, ink_colors: ['sapphire'], type: 'character' },
            { id: '141_TFC', internal_name: 'belle_inventive engineer', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '141_FAB', internal_name: 'alice_accidentally adrift', count: 1, ink_colors: ['sapphire'], type: 'character' },
            { id: '156_INK', internal_name: 'the queen_mirror seeker', count: 1, ink_colors: ['sapphire'], type: 'character' },
            { id: '142_FAB', internal_name: 'mulan_considerate diplomat', count: 1, ink_colors: ['sapphire'], type: 'character' },
            { id: '150_INK', internal_name: 'maid marian_delightful dreamer', count: 3, ink_colors: ['sapphire'], type: 'character' },
            { id: '155_TFC', internal_name: 'mufasa_king of the pride lands', count: 3, ink_colors: ['sapphire'], type: 'character' },
            { id: '148_ROF', internal_name: 'grand pabbie_oldest and wisest', count: 1, ink_colors: ['sapphire'], type: 'character' },
            { id: '162_URS', internal_name: 'dig a little deeper', count: 1, ink_colors: ['sapphire'], type: 'song' },
            { id: '163_INK', internal_name: 'aurelian gyrosensor', count: 2, ink_colors: ['sapphire'], type: 'item' },
            { id: '166_TFC', internal_name: 'coconut basket', count: 2, ink_colors: ['sapphire'], type: 'item' },
            { id: '170_INK', internal_name: 'motunui_island paradise', count: 2, ink_colors: ['sapphire'], type: 'location' }
        ],
        ink_colors: ['amber', 'sapphire']
    },
    {
        name: 'Fabled A',
        favourite: false,
        deckID: 'builtin-FAB-a',
        source: 'Lorcana',
        setCode: 'FAB',
        deckJSON: [
            { id: '78_FAB', internal_name: 'bobby zimuruski_spray cheese kid', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '69_TFC', internal_name: 'aladdin_prince ali', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '87_TFC', internal_name: 'megara_pulling the strings', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '74_FAB', internal_name: 'goofy_set for adventure', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '75_FAB', internal_name: 'max goof_rebellious teen', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '78_ROF', internal_name: 'donald duck_sleepwalker', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '89_TFC', internal_name: 'mickey mouse_steamboat pilot', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '92_INK', internal_name: 'wildcat_mechanic', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '77_ROF', internal_name: 'donald duck_perfect gentleman', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '84_TFC', internal_name: 'kuzco_temperamental emperor', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '95_ROF', internal_name: 'virana_fang chief', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '99_ROF', internal_name: 'improvise', count: 3, ink_colors: ['emerald'], type: 'action' },
            { id: '94_FAB', internal_name: 'stand out', count: 2, ink_colors: ['emerald'], type: 'song' },
            { id: '95_TFC', internal_name: 'mother knows best', count: 2, ink_colors: ['emerald'], type: 'song' },
            { id: '99_URS', internal_name: 'signed contract', count: 2, ink_colors: ['emerald'], type: 'item' },
            { id: '124_TFC', internal_name: 'sergeant tibbs_courageous cat', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '112_TFC', internal_name: 'lefou_instigator', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '109_FAB', internal_name: 'powerline_taking the stage', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '113_FAB', internal_name: 'roxanne_powerline fan', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '112_FAB', internal_name: 'max goof_rockin\' teen', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '117_FAB', internal_name: 'powerline_musical superstar', count: 1, ink_colors: ['ruby'], type: 'character' },
            { id: '114_FAB', internal_name: 'p.j. pete_caught up in the music', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '110_FAB', internal_name: 'powerline_world\'s greatest rock star', count: 1, ink_colors: ['ruby'], type: 'character' },
            { id: '133_ROF', internal_name: 'you can fly!', count: 3, ink_colors: ['ruby'], type: 'song' },
            { id: '129_URS', internal_name: 'be king undisputed', count: 2, ink_colors: ['ruby'], type: 'song' },
            { id: '128_URS', internal_name: 'a pirate\'s life', count: 2, ink_colors: ['ruby'], type: 'song' },
            { id: '130_FAB', internal_name: 'i2i', count: 1, ink_colors: ['ruby'], type: 'song' },
            { id: '134_INK', internal_name: 'agrabah_marketplace', count: 3, ink_colors: ['ruby'], type: 'location' }
        ],
        ink_colors: ['emerald', 'ruby']
    },
    {
        name: 'Whispers in the Well B',
        favourite: false,
        deckID: 'builtin-WHI-b',
        source: 'Lorcana',
        setCode: 'WHI',
        deckJSON: [
            { id: '141_WHI', internal_name: 'daisy duck_ghost finder', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '138_WHI', internal_name: 'hen wen_prophetic pig', count: 3, ink_colors: ['sapphire'], type: 'character' },
            { id: '157_WHI', internal_name: 'pluto_clever cluefinder', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '159_WHI', internal_name: 'kristoff_mining the ruins', count: 1, ink_colors: ['sapphire'], type: 'character' },
            { id: '137_WHI', internal_name: 'judy hopps_on the case', count: 3, ink_colors: ['sapphire'], type: 'character' },
            { id: '154_TFC', internal_name: 'mickey mouse_detective', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '149_WHI', internal_name: 'jasmine_soothing princess', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '156_WHI', internal_name: 'judy hopps_uncovering clues', count: 1, ink_colors: ['sapphire'], type: 'character' },
            { id: '146_WHI', internal_name: 'genie_investigative mind', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '147_WHI', internal_name: 'scuttle_birdbrained', count: 3, ink_colors: ['sapphire'], type: 'character' },
            { id: '161_WHI', internal_name: 'hen wen\'s visions', count: 2, ink_colors: ['sapphire'], type: 'action' },
            { id: '182_WHI', internal_name: 'black heron_real bad egg', count: 3, ink_colors: ['steel'], type: 'character' },
            { id: '181_WHI', internal_name: 'minnie mouse_ghost hunter', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '179_WHI', internal_name: 'basil_tenacious mouse', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '193_WHI', internal_name: 'zeus_missing his spark', count: 1, ink_colors: ['steel'], type: 'character' },
            { id: '172_WHI', internal_name: 'donald duck_ghost hunter', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '171_WHI', internal_name: 'robin hood_ephemeral archer', count: 1, ink_colors: ['steel'], type: 'character' },
            { id: '194_WHI', internal_name: 'the headless horseman_relentless spirit', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '187_WHI', internal_name: 'nick wilde_persistent investigator', count: 1, ink_colors: ['steel'], type: 'character' },
            { id: '175_WHI', internal_name: 'clawhauser_donut detective', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '196_WHI', internal_name: 'putting it all together', count: 2, ink_colors: ['steel'], type: 'action' },
            { id: '199_WHI', internal_name: 'the robot queen', count: 2, ink_colors: ['steel'], type: 'item' },
            { id: '204_WHI', internal_name: 'castle wyvern_above the clouds', count: 1, ink_colors: ['steel'], type: 'location' },
            { id: '178_WHI', internal_name: 'nick wilde_sly fox sleuth', count: 3, ink_colors: ['steel'], type: 'character' },
            { id: '176_WHI', internal_name: 'francine_eyeing the evidence', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '184_WHI', internal_name: 'david xanatos_steel clan leader', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '139_WHI', internal_name: 'anna_making snow plans', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '150_WHI', internal_name: 'judy hopps_lead detective', count: 1, ink_colors: ['sapphire'], type: 'character' },
            { id: '162_WHI', internal_name: 'promising lead', count: 2, ink_colors: ['sapphire'], type: 'action' },
            { id: '166_WHI', internal_name: 'detective\'s badge', count: 2, ink_colors: ['sapphire'], type: 'item' },
            { id: '203_WHI', internal_name: 'zootopia_police headquarters', count: 2, ink_colors: ['steel'], type: 'location' }
        ],
        ink_colors: ['sapphire', 'steel']
    },
    {
        name: 'Whispers in the Well A',
        favourite: false,
        deckID: 'builtin-WHI-a',
        source: 'Lorcana',
        setCode: 'WHI',
        deckJSON: [
            { id: '7_WHI', internal_name: 'eilonwy_princess of llyr', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '70_WHI', internal_name: 'big nose_lovesick poet', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '81_WHI', internal_name: 'flynn rider_spectral scoundrel', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '69_WHI', internal_name: 'baloo_laid-back bear', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '2_WHI', internal_name: 'gaston_frightful bully', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '12_WHI', internal_name: 'bagheera_cautious explorer', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '80_WHI', internal_name: 'emily quackfaster_level-headed librarian', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '8_WHI', internal_name: 'scrooge mcduck_on the right track', count: 1, ink_colors: ['amber'], type: 'character' },
            { id: '9_WHI', internal_name: 'webby vanderquack_knowledge seeker', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '90_WHI', internal_name: 'akela_forest runner', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '86_WHI', internal_name: 'megara_secret keeper', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '22_WHI', internal_name: 'della duck_returning mother', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '11_WHI', internal_name: 'mrs. beakley_former s.h.u.s.h. agent', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '85_WHI', internal_name: 'baloo_carefree bear', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '78_WHI', internal_name: 'hook hand_unexpectedly friendly', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '18_WHI', internal_name: 'scrooge mcduck_cavern prospector', count: 1, ink_colors: ['amber'], type: 'character' },
            { id: '20_WHI', internal_name: 'simba_king in the making', count: 1, ink_colors: ['amber'], type: 'character' },
            { id: '96_WHI', internal_name: 'chomp!', count: 2, ink_colors: ['emerald'], type: 'action' },
            { id: '94_WHI', internal_name: 'so be it!', count: 2, ink_colors: ['emerald'], type: 'action' },
            { id: '33_WHI', internal_name: 'munchings and crunchings', count: 2, ink_colors: ['amber'], type: 'item' },
            { id: '28_WHI', internal_name: 'della\'s moon lullaby', count: 2, ink_colors: ['amber'], type: 'song' },
            { id: '30_WHI', internal_name: 'recovered page', count: 2, ink_colors: ['amber'], type: 'item' },
            { id: '34_WHI', internal_name: 'duckburg_funso\'s funzone', count: 1, ink_colors: ['amber'], type: 'location' },
            { id: '5_WHI', internal_name: 'higgins_undercover officer', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '71_WHI', internal_name: 'flotsam_slippery as an eel', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '21_WHI', internal_name: 'goofy_ghost hunter', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '82_WHI', internal_name: 'bellwether_master manipulator', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '84_WHI', internal_name: 'penumbra_moon alien', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '77_WHI', internal_name: 'jetsam_opportunistic eel', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '101_WHI', internal_name: 'blessed bagpipes', count: 2, ink_colors: ['emerald'], type: 'item' }
        ],
        ink_colors: ['amber', 'emerald']
    },
    // Wilds Unknown starter built-in decks
    {
        name: 'Wilds Unknown A',
        favourite: false,
        deckID: 'builtin-WIL-a',
        source: 'Lorcana',
        setCode: 'WIL',
        deckJSON: [
            { id: '47_WIL', internal_name: 'will o\' the wisp_forest spirit', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '59_ROF', internal_name: 'winnie the pooh_hunny wizard', count: 3, ink_colors: ['amethyst'], type: 'character' },
            { id: '43_WIL', internal_name: 'happy_joyful adventurer', count: 3, ink_colors: ['amethyst'], type: 'character' },
            { id: '46_WIL', internal_name: 'frozone_super slick', count: 3, ink_colors: ['amethyst'], type: 'character' },
            { id: '53_WIL', internal_name: 'mirage_super recruiter', count: 3, ink_colors: ['amethyst'], type: 'character' },
            { id: '44_WIL', internal_name: 'sleepy_deep sleeper', count: 3, ink_colors: ['amethyst'], type: 'character' },
            { id: '51_WIL', internal_name: 'elinor_bespelled queen', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '52_WIL', internal_name: 'mickey mouse_experienced traveler', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '54_WIL', internal_name: 'edna mode_fashion designer', count: 1, ink_colors: ['amethyst'], type: 'character' },
            { id: '59_WIL', internal_name: 'frozone_super cool', count: 1, ink_colors: ['amethyst'], type: 'character' },
            { id: '48_WIL', internal_name: 'violet parr_learning new powers', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '42_WIL', internal_name: 'sneezy_startlingly loud', count: 3, ink_colors: ['amethyst'], type: 'character' },
            { id: '66_WIL', internal_name: 'super suit', count: 2, ink_colors: ['amethyst'], type: 'item' },
            { id: '63_WIL', internal_name: 'super relocation program', count: 2, ink_colors: ['amethyst'], type: 'action' },
            { id: '49_WIL', internal_name: 'mrs. incredible_super stretchy', count: 1, ink_colors: ['amethyst'], type: 'character' },
            { id: '41_WSP', internal_name: 'rabbit_fed up', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '120_WSP', internal_name: 'goofy_marley\'s clumsy spirit', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '132_WIL', internal_name: 'hero work', count: 1, ink_colors: ['ruby'], type: 'action' },
            { id: '115_WIL', internal_name: 'daisy duck_trendy traveler', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '112_TFC', internal_name: 'lefou_instigator', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '134_WHI', internal_name: 'mushu\'s rocket', count: 2, ink_colors: ['ruby'], type: 'item' },
            { id: '136_WHI', internal_name: 'sleepy hollow_the bridge', count: 2, ink_colors: ['ruby'], type: 'location' },
            { id: '115_WSP', internal_name: 'negaduck_evil doppelganger', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '104_WIL', internal_name: 'mr. incredible_bob parr', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '116_WSP', internal_name: 'negaduck_public enemy number one', count: 1, ink_colors: ['ruby'], type: 'character' },
            { id: '129_WIL', internal_name: 'inner strength', count: 3, ink_colors: ['ruby'], type: 'action' },
            { id: '118_WIL', internal_name: 'dash parr_super speedy', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '121_WIL', internal_name: 'jack-jack parr_incredible potential', count: 1, ink_colors: ['ruby'], type: 'character' }
        ],
        ink_colors: ['amethyst', 'ruby']
    },
    {
        name: 'Wilds Unknown B',
        favourite: false,
        deckID: 'builtin-WIL-b',
        source: 'Lorcana',
        setCode: 'WIL',
        deckJSON: [
            { id: '33_WIL', internal_name: 'safety rope', count: 2, ink_colors: ['amber'], type: 'item' },
            { id: '27_WIL', internal_name: 'chip_team player', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '11_WIL', internal_name: 'hamm_piggy bank', count: 1, ink_colors: ['amber'], type: 'character' },
            { id: '24_WIL', internal_name: 'julieta madrigal_caring baker', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '6_WIL', internal_name: 'agustin madrigal_exceptionally kind', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '34_WIL', internal_name: 'andy\'s room_home base', count: 1, ink_colors: ['amber'], type: 'location' },
            { id: '17_WIL', internal_name: 'bullseye_loyal horse', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '21_WIL', internal_name: 'woody_leader of the toys', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '25_WIL', internal_name: 'pluto_vigilant traveler', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '20_WIL', internal_name: 'jessie_lively cowgirl', count: 1, ink_colors: ['amber'], type: 'character' },
            { id: '13_WIL', internal_name: 'bo peep_caring shepherd', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '29_WIL', internal_name: 'this growing pressure', count: 3, ink_colors: ['amber'], type: 'song' },
            { id: '3_WIL', internal_name: 'woody_waiting for a friend', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '10_WIL', internal_name: 'rex_protective dinosaur', count: 1, ink_colors: ['amber'], type: 'character' },
            { id: '78_WIL', internal_name: 'lord macguffin_clever swordsman', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '77_WIL', internal_name: 'rc_remote-controlled car', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '76_WIL', internal_name: 'buzz lightyear_space ranger', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '89_WIL', internal_name: 'merida_gifted archer', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '79_WIL', internal_name: 'lenny_toy binoculars', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '72_WIL', internal_name: 'tod_nimble fox', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '70_WIL', internal_name: 'hamish, hubert & harris_troublemaking triplets', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '95_WIL', internal_name: 'strange things', count: 3, ink_colors: ['emerald'], type: 'song' },
            { id: '69_WIL', internal_name: 'merida_defiant daughter', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '85_WIL', internal_name: 'buzz lightyear_on the way', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '75_WIL', internal_name: 'the queen_evil ruler', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '84_WIL', internal_name: 'donald duck_distracted traveler', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '81_WIL', internal_name: 'peter pan_searching far and wide', count: 2, ink_colors: ['emerald'], type: 'character' }
        ],
        ink_colors: ['amber', 'emerald']
    },
    // Shimmering Skies starter built-in decks
    {
        name: 'Shimmering Skies A',
        favourite: false,
        deckID: 'builtin-SSK-a',
        source: 'Lorcana',
        setCode: 'SSK',
        deckJSON: [
            { id: '94_SSK', internal_name: 'hypnotic deduction', count: 3, ink_colors: ['emerald'], type: 'action' },
            { id: '93_SSK', internal_name: 'scar_vengeful lion', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '70_SSK', internal_name: 'shenzi_scar\'s accomplice', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '69_SSK', internal_name: 'robin hood_timely contestant', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '184_SSK', internal_name: 'yzma_unjustly treated', count: 1, ink_colors: ['steel'], type: 'character' },
            { id: '95_SSK', internal_name: 'night howler rage', count: 2, ink_colors: ['emerald'], type: 'action' },
            { id: '175_SSK', internal_name: 'royal guard_bovine protector', count: 3, ink_colors: ['steel'], type: 'character' },
            { id: '72_SSK', internal_name: 'zazu_advisor to mufasa', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '77_SSK', internal_name: 'robin hood_archery contestant', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '87_SSK', internal_name: 'banzai_taunting hyena', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '88_SSK', internal_name: 'robin hood_sneaky sleuth', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '177_SSK', internal_name: 'sleepy_sluggish knight', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '195_SSK', internal_name: 'pete_games referee', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '71_SSK', internal_name: 'little john_camp cook', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '73_SSK', internal_name: 'ulf_mime', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '74_SSK', internal_name: 'ed_laughing hyena', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '81_SSK', internal_name: 'ed_hysterical partygoer', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '91_SSK', internal_name: 'shenzi_head hyena', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '102_SSK', internal_name: 'tropical rainforest_jaguar lair', count: 2, ink_colors: ['emerald'], type: 'location' },
            { id: '173_SSK', internal_name: 'simba_lost prince', count: 3, ink_colors: ['steel'], type: 'character' },
            { id: '174_SSK', internal_name: 'rudy_groove disrupter', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '178_SSK', internal_name: 'kronk_unlicensed investigator', count: 3, ink_colors: ['steel'], type: 'character' },
            { id: '179_SSK', internal_name: 'heihei_protective rooster', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '185_SSK', internal_name: 'kronk_head of security', count: 1, ink_colors: ['steel'], type: 'character' },
            { id: '190_SSK', internal_name: 'arthur_wart', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '192_SSK', internal_name: 'simba_son of mufasa', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '199_SSK', internal_name: 'food fight!', count: 2, ink_colors: ['steel'], type: 'action' },
            { id: '196_SSK', internal_name: 'tug-of-war', count: 1, ink_colors: ['steel'], type: 'action' },
            { id: '197_SSK', internal_name: 'when will my life begin?', count: 3, ink_colors: ['steel'], type: 'song' }
        ],
        ink_colors: ['emerald', 'steel']
    },
    {
        name: 'Shimmering Skies B',
        favourite: false,
        deckID: 'builtin-SSK-b',
        source: 'Lorcana',
        setCode: 'SSK',
        deckJSON: [
            { id: '59_SSK', internal_name: 'hypnotic strength', count: 3, ink_colors: ['amethyst'], type: 'action' },
            { id: '112_SSK', internal_name: 'mickey mouse_enthusiastic dancer', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '125_SSK', internal_name: 'simba_adventurous successor', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '36_SSK', internal_name: 'the nokk_mythical spirit', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '42_SSK', internal_name: 'gale_wind spirit', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '50_SSK', internal_name: 'olaf_happy passenger', count: 1, ink_colors: ['amethyst'], type: 'character' },
            { id: '57_SSK', internal_name: 'king of hearts_monarch of wonderland', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '106_SSK', internal_name: 'turbo_royal hack', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '104_SSK', internal_name: 'wreck-it ralph_demolition dude', count: 1, ink_colors: ['ruby'], type: 'character' },
            { id: '114_SSK', internal_name: 'taffyta muttonfudge_crowd favorite', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '60_SSK', internal_name: 'finders keepers', count: 2, ink_colors: ['amethyst'], type: 'action' },
            { id: '46_SSK', internal_name: 'anna_mystical majesty', count: 1, ink_colors: ['amethyst'], type: 'character' },
            { id: '124_SSK', internal_name: 'vanellope von schweetz_random roster racer', count: 1, ink_colors: ['ruby'], type: 'character' },
            { id: '40_SSK', internal_name: 'bruni_fire salamander', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '110_SSK', internal_name: 'snowanna rainbeau_cool competitor', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '117_SSK', internal_name: 'taffyta muttonfudge_sour speedster', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '122_SSK', internal_name: 'donald duck_daisy\'s date', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '133_SSK', internal_name: 'the sword released', count: 1, ink_colors: ['ruby'], type: 'item' },
            { id: '39_SSK', internal_name: 'archimedes_exasperated owl', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '41_SSK', internal_name: 'earth giant_living mountain', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '47_SSK', internal_name: 'archimedes_electrified owl', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '48_SSK', internal_name: 'elsa_the fifth spirit', count: 1, ink_colors: ['amethyst'], type: 'character' },
            { id: '54_SSK', internal_name: 'maleficent_vengeful sorceress', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '56_SSK', internal_name: 'anna_eager acolyte', count: 3, ink_colors: ['amethyst'], type: 'character' },
            { id: '68_SSK', internal_name: 'the library_a gift for belle', count: 2, ink_colors: ['amethyst'], type: 'location' },
            { id: '64_SSK', internal_name: 'retrosphere', count: 2, ink_colors: ['amethyst'], type: 'item' },
            { id: '108_SSK', internal_name: 'rancis fluggerbutter_chocolate charger', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '103_SSK', internal_name: 'taffyta muttonfudge_ruthless rival', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '111_SSK', internal_name: 'daisy duck_spotless food-fighter', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '126_SSK', internal_name: 'minnie mouse_dazzling dancer', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '130_SSK', internal_name: 'glimmer vs glimmer', count: 2, ink_colors: ['ruby'], type: 'action' }
        ],
        ink_colors: ['amethyst', 'ruby']
    },
    // Reign of Jafar starter built-in decks
    {
        name: 'Reign of Jafar A',
        favourite: false,
        deckID: 'builtin-JAF-a',
        source: 'Lorcana',
        setCode: 'JAF',
        deckJSON: [
            { id: '134_JAF', internal_name: 'thumper_young bunny', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '141_JAF', internal_name: 'mulan_charging ahead', count: 1, ink_colors: ['ruby', 'steel'], type: 'character' },
            { id: '181_JAF', internal_name: 'atitaya_fang general', count: 3, ink_colors: ['steel'], type: 'character' },
            { id: '122_JAF', internal_name: 'honest john_shameless schemer', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '131_JAF', internal_name: 'cri-kee_part of the team', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '132_JAF', internal_name: 'lafayette_sleepy basset hound', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '142_JAF', internal_name: 'mushu_your worst nightmare', count: 1, ink_colors: ['ruby', 'steel'], type: 'character' },
            { id: '144_JAF', internal_name: 'friend owl_cantankerous neighbor', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '150_JAF', internal_name: 'twitterpated', count: 2, ink_colors: ['ruby'], type: 'action' },
            { id: '152_JAF', internal_name: 'the sword of shan-yu', count: 1, ink_colors: ['ruby'], type: 'item' },
            { id: '121_ARI', internal_name: 'grandmother fa_spirited elder', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '194_JAF', internal_name: 'vinnie_green pigeon', count: 1, ink_colors: ['steel'], type: 'character' },
            { id: '149_JAF', internal_name: 'light the fuse', count: 2, ink_colors: ['ruby', 'steel'], type: 'action' },
            { id: '203_JAF', internal_name: 'quick shot', count: 2, ink_colors: ['steel'], type: 'action' },
            { id: '187_JAF', internal_name: 'general li_head of the imperial army', count: 3, ink_colors: ['steel'], type: 'character' },
            { id: '193_JAF', internal_name: 'khan_war horse', count: 3, ink_colors: ['steel'], type: 'character' },
            { id: '200_JAF', internal_name: 'stitch_alien troublemaker', count: 1, ink_colors: ['steel'], type: 'character' },
            { id: '146_JAF', internal_name: 'prince john_fraidy-cat', count: 1, ink_colors: ['ruby'], type: 'character' },
            { id: '202_JAF', internal_name: 'beyond the horizon', count: 2, ink_colors: ['steel'], type: 'song' },
            { id: '123_ARI', internal_name: 'the matchmaker_unforgiving expert', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '130_JAF', internal_name: 'mushu_fast-talking dragon', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '192_JAF', internal_name: 'zipper_flying ranger', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '182_JAF', internal_name: 'bobby_purple pigeon', count: 3, ink_colors: ['steel'], type: 'character' },
            { id: '174_TFC', internal_name: 'captain hook_forceful duelist', count: 3, ink_colors: ['steel'], type: 'character' },
            { id: '104_AZS', internal_name: 'kakamora_boarding party', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '193_ARI', internal_name: 'mulan_disguised soldier', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '204_ARI', internal_name: 'training staff', count: 3, ink_colors: ['steel'], type: 'item' }
        ],
        ink_colors: ['ruby', 'steel']
    },
    {
        name: 'Reign of Jafar B',
        favourite: false,
        deckID: 'builtin-JAF-b',
        source: 'Lorcana',
        setCode: 'JAF',
        deckJSON: [
            { id: '9_JAF', internal_name: 'tiana_natural talent', count: 1, ink_colors: ['amber'], type: 'character' },
            { id: '59_JAF', internal_name: 'madam mim_up to no good', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '1_JAF', internal_name: 'louie_one cool duck', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '77_JAF', internal_name: 'forest duel', count: 2, ink_colors: ['amethyst'], type: 'action' },
            { id: '78_JAF', internal_name: 'they never come back', count: 2, ink_colors: ['amethyst'], type: 'action' },
            { id: '43_JAF', internal_name: 'trials and tribulations', count: 3, ink_colors: ['amber'], type: 'song' },
            { id: '2_JAF', internal_name: 'dewey_lovable showoff', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '51_JAF', internal_name: 'bruno madrigal_single-minded', count: 3, ink_colors: ['amethyst'], type: 'character' },
            { id: '56_JAF', internal_name: 'ryder_fleet-footed infiltrator', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '37_ARI', internal_name: 'pepa madrigal_sensitive sister', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '5_JAF', internal_name: 'antonio madrigal_friend to all', count: 1, ink_colors: ['amber', 'amethyst'], type: 'character' },
            { id: '57_JAF', internal_name: 'bambi_prince of the forest', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '31_JAF', internal_name: 'antonio\'s jaguar_faithful companion', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '79_JAF', internal_name: 'fantastical and magical', count: 1, ink_colors: ['amethyst'], type: 'song' },
            { id: '46_JAF', internal_name: 'druun_ravenous plague', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '38_ARI', internal_name: 'so much to give', count: 3, ink_colors: ['amber'], type: 'song' },
            { id: '34_JAF', internal_name: 'alma madrigal_accepting grandmother', count: 3, ink_colors: ['amber', 'amethyst'], type: 'character' },
            { id: '8_JAF', internal_name: 'charlotte la bouff_mardi gras princess', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '10_JAF', internal_name: 'mirabel madrigal_curious child', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '58_JAF', internal_name: 'poe de spell_magica\'s brother', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '75_JAF', internal_name: 'camilo madrigal_center stage', count: 3, ink_colors: ['amethyst'], type: 'character' },
            { id: '16_ARI', internal_name: 'mariano guzman_handsome suitor', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '3_JAF', internal_name: 'huey_reliable leader', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '20_JAF', internal_name: 'bruno madrigal_singing seer', count: 1, ink_colors: ['amber', 'amethyst'], type: 'character' },
            { id: '35_JAF', internal_name: 'clawhauser_front desk officer', count: 1, ink_colors: ['amber'], type: 'character' },
            { id: '76_JAF', internal_name: 'flower_shy skunk', count: 1, ink_colors: ['amethyst'], type: 'character' },
            { id: '25_SSK', internal_name: 'try everything', count: 2, ink_colors: ['amber'], type: 'song' },
            { id: '81_ARI', internal_name: 'this is my family', count: 3, ink_colors: ['amethyst'], type: 'song' },
            { id: '78_ARI', internal_name: 'dolores madrigal_within earshot', count: 2, ink_colors: ['amethyst'], type: 'character' }
        ],
        ink_colors: ['amber', 'amethyst']
    },
    // Archazia's Island starter built-in decks
    {
        name: 'Archazia\'s Island A',
        favourite: false,
        deckID: 'builtin-ARI-a',
        source: 'Lorcana',
        setCode: 'ARI',
        deckJSON: [
            { id: '77_ARI', internal_name: 'kashekim_ancient ruler', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '75_ARI', internal_name: 'panic_high-strung imp', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '188_ARI', internal_name: 'fa zhou_war hero', count: 1, ink_colors: ['steel'], type: 'character' },
            { id: '179_AZS', internal_name: 'king hubert_phillip\'s father', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '49_ARI', internal_name: 'iago_giant spectral parrot', count: 1, ink_colors: ['amethyst'], type: 'character' },
            { id: '175_SSK', internal_name: 'royal guard_bovine protector', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '47_ARI', internal_name: 'treasure guardian_foreboding sentry', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '58_ARI', internal_name: 'te ka_lava monster', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '190_ARI', internal_name: 'jafar_aspiring ruler', count: 3, ink_colors: ['steel'], type: 'character' },
            { id: '60_AZS', internal_name: 'a very merry unbirthday', count: 2, ink_colors: ['amethyst'], type: 'song' },
            { id: '57_ARI', internal_name: 'giant cobra_ghostly serpent', count: 3, ink_colors: ['amethyst', 'steel'], type: 'character' },
            { id: '64_SSK', internal_name: 'retrosphere', count: 2, ink_colors: ['amethyst'], type: 'item' },
            { id: '190_SSK', internal_name: 'arthur_wart', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '44_AZS', internal_name: 'the carpenter_dinner companion', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '201_AZS', internal_name: 'training dummy', count: 2, ink_colors: ['steel'], type: 'item' },
            { id: '51_ARI', internal_name: 'jafar_newly crowned', count: 1, ink_colors: ['amethyst', 'steel'], type: 'character' },
            { id: '61_ARI', internal_name: 'pain_impudent imp', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '46_ARI', internal_name: 'tanana_tribal elder', count: 2, ink_colors: ['amethyst'], type: 'character' },
            { id: '62_ARI', internal_name: 'rajah_ghostly tiger', count: 3, ink_colors: ['amethyst'], type: 'character' },
            { id: '80_ARI', internal_name: 'magical maneuvers', count: 2, ink_colors: ['amethyst'], type: 'action' },
            { id: '196_ARI', internal_name: 'mufasa_respected king', count: 3, ink_colors: ['steel'], type: 'character' },
            { id: '182_ARI', internal_name: 'akela_wolf pack elder', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '186_ARI', internal_name: 'raya_guidance seeker', count: 1, ink_colors: ['steel'], type: 'character' },
            { id: '84_ARI', internal_name: 'amethyst coil', count: 2, ink_colors: ['amethyst'], type: 'item' },
            { id: '83_ARI', internal_name: 'restoring the crown', count: 1, ink_colors: ['amethyst', 'steel'], type: 'action' },
            { id: '189_ARI', internal_name: 'razoul_menacing guard', count: 3, ink_colors: ['steel'], type: 'character' },
            { id: '56_ARI', internal_name: 'madam mim_cheating spellcaster', count: 1, ink_colors: ['amethyst'], type: 'character' },
            { id: '183_ARI', internal_name: 'helga sinclair_tough as nails', count: 2, ink_colors: ['steel'], type: 'character' },
            { id: '185_ARI', internal_name: 'heihei_rambling rooster', count: 3, ink_colors: ['steel'], type: 'character' },
            { id: '202_ARI', internal_name: 'double trouble', count: 2, ink_colors: ['steel'], type: 'action' }
        ],
        ink_colors: ['amethyst', 'steel']
    },
    {
        name: 'Archazia\'s Island B',
        favourite: false,
        deckID: 'builtin-ARI-b',
        source: 'Lorcana',
        setCode: 'ARI',
        deckJSON: [
            { id: '164_AZS', internal_name: 'helping hand', count: 2, ink_colors: ['sapphire'], type: 'action' },
            { id: '138_ARI', internal_name: 'maurice_unconventional inventor', count: 1, ink_colors: ['ruby'], type: 'character' },
            { id: '157_ARI', internal_name: 'monsieur d\'arque_despicable proprietor', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '162_SSK', internal_name: 'ever as before', count: 2, ink_colors: ['sapphire'], type: 'song' },
            { id: '151_ARI', internal_name: 'maurice\'s machine', count: 3, ink_colors: ['ruby', 'sapphire'], type: 'item' },
            { id: '165_SSK', internal_name: 'medal of heroes', count: 2, ink_colors: ['sapphire'], type: 'item' },
            { id: '134_ARI', internal_name: 'moana_island explorer', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '136_ARI', internal_name: 'beast_frustrated designer', count: 1, ink_colors: ['ruby', 'sapphire'], type: 'character' },
            { id: '158_ARI', internal_name: 'gaetan moliere_the mole', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '138_SSK', internal_name: 'chaca_impressive daughter', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '155_SSK', internal_name: 'donald duck_focused flatfoot', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '132_AZS', internal_name: 'longboat', count: 2, ink_colors: ['ruby'], type: 'item' },
            { id: '133_AZS', internal_name: 'gold coin', count: 2, ink_colors: ['ruby'], type: 'item' },
            { id: '146_ARI', internal_name: 'edgar balthazar_ambitious butler', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '166_ARI', internal_name: 'marie_favored kitten', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '126_ARI', internal_name: 'belle_mechanic extraordinaire', count: 1, ink_colors: ['ruby', 'sapphire'], type: 'character' },
            { id: '131_ARI', internal_name: 'toby_dogged companion', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '150_ARI', internal_name: 'unconventional tool', count: 2, ink_colors: ['ruby'], type: 'item' },
            { id: '170_ARI', internal_name: 'robin hood_eye for detail', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '127_ARI', internal_name: 'cy-bug_invasive enemy', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '144_ARI', internal_name: 'sir kay_unruly knight', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '132_ARI', internal_name: 'beagle boys_small-time crooks', count: 2, ink_colors: ['ruby', 'sapphire'], type: 'character' },
            { id: '140_ARI', internal_name: 'lyle tiberius rourke_crystallized mercenary', count: 1, ink_colors: ['ruby'], type: 'character' },
            { id: '159_ARI', internal_name: 'belle_apprentice inventor', count: 3, ink_colors: ['sapphire'], type: 'character' },
            { id: '125_ARI', internal_name: 'stabbington brother_without a patch', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '130_ARI', internal_name: 'cogsworth_climbing clock', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '178_ARI', internal_name: 'all is found', count: 1, ink_colors: ['sapphire'], type: 'song' },
            { id: '149_ARI', internal_name: 'ruby coil', count: 2, ink_colors: ['ruby'], type: 'item' },
            { id: '164_ARI', internal_name: 'kida_creative thinker', count: 1, ink_colors: ['sapphire'], type: 'character' },
            { id: '174_ARI', internal_name: 'jebidiah farnsworth_expedition cook', count: 3, ink_colors: ['sapphire'], type: 'character' }
        ],
        ink_colors: ['ruby', 'sapphire']
    },
    // Azurite Sea starter built-in decks
    {
        name: 'Azurite Sea A',
        favourite: false,
        deckID: 'builtin-AZS-a',
        source: 'Lorcana',
        setCode: 'AZS',
        deckJSON: [
            { id: '130_AZS', internal_name: 'the islands i pulled from the sea', count: 1, ink_colors: ['ruby'], type: 'song' },
            { id: '118_AZS', internal_name: 'john darling_sophisticated swordsman', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '7_SSK', internal_name: 'tuke_northern moose', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '136_SSK', internal_name: 'ratigan\'s party_seedy back room', count: 1, ink_colors: ['ruby'], type: 'location' },
            { id: '22_AZS', internal_name: 'rabbit_indignant pirate', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '1_AZS', internal_name: 'owl_pirate lookout', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '25_AZS', internal_name: 'jim hawkins_honorable pirate', count: 1, ink_colors: ['amber'], type: 'character' },
            { id: '129_AZS', internal_name: 'lead the way', count: 2, ink_colors: ['ruby'], type: 'action' },
            { id: '126_AZS', internal_name: 'tigger_in the crow\'s nest', count: 1, ink_colors: ['ruby'], type: 'character' },
            { id: '23_AZS', internal_name: 'roo_littlest pirate', count: 3, ink_colors: ['amber'], type: 'character' },
            { id: '105_AZS', internal_name: 'kakamora_pirate pitcher', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '108_AZS', internal_name: 'wendy darling_courageous captain', count: 1, ink_colors: ['ruby'], type: 'character' },
            { id: '4_AZS', internal_name: 'gopher_ship\'s carpenter', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '34_AZS', internal_name: 'hundred acre island_pooh\'s home', count: 2, ink_colors: ['amber'], type: 'location' },
            { id: '104_AZS', internal_name: 'kakamora_boarding party', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '136_AZS', internal_name: 'skull rock_isolated fortress', count: 2, ink_colors: ['ruby'], type: 'location' },
            { id: '28_AZS', internal_name: 'i won\'t give in', count: 2, ink_colors: ['amber'], type: 'song' },
            { id: '4_SSK', internal_name: 'rutt_northern moose', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '12_SSK', internal_name: 'fix-it felix, jr._niceland steward', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '17_SSK', internal_name: 'fix-it felix, jr._delighted sightseer', count: 2, ink_colors: ['amber'], type: 'character' },
            { id: '32_SSK', internal_name: 'amber chromicon', count: 2, ink_colors: ['amber'], type: 'item' },
            { id: '113_SSK', internal_name: 'ratigan_raging rat', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '3_AZS', internal_name: 'winnie the pooh_hunny pirate', count: 1, ink_colors: ['amber'], type: 'character' },
            { id: '115_AZS', internal_name: 'mickey mouse_courageous sailor', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '29_AZS', internal_name: 'rescue rangers away!', count: 2, ink_colors: ['amber'], type: 'action' },
            { id: '32_AZS', internal_name: 'pooh pirate ship', count: 1, ink_colors: ['amber'], type: 'item' },
            { id: '106_AZS', internal_name: 'jasmine_rebellious princess', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '109_AZS', internal_name: 'john silver_ferocious friend', count: 1, ink_colors: ['ruby'], type: 'character' },
            { id: '111_AZS', internal_name: 'michael darling_playful swordsman', count: 3, ink_colors: ['ruby'], type: 'character' },
            { id: '117_AZS', internal_name: 'moana_self-taught sailor', count: 2, ink_colors: ['ruby'], type: 'character' },
            { id: '121_AZS', internal_name: 'moana_kakamora leader', count: 1, ink_colors: ['ruby'], type: 'character' }
        ],
        ink_colors: ['amber', 'ruby']
    },
    {
        name: 'Azurite Sea B',
        favourite: false,
        deckID: 'builtin-AZS-b',
        source: 'Lorcana',
        setCode: 'AZS',
        deckJSON: [
            { id: '76_SSK', internal_name: 'merryweather_good fairy', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '78_AZS', internal_name: 'heathcliff_stoic butler', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '89_AZS', internal_name: 'goofy_expert shipwright', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '144_AZS', internal_name: 'pleakley_scientific expert', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '87_AZS', internal_name: 'alistair krei_ambitious entrepreneur', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '166_AZS', internal_name: 'baymax\'s healthcare chip', count: 2, ink_colors: ['sapphire'], type: 'item' },
            { id: '170_AZS', internal_name: 'institute of technology_prestigious university', count: 2, ink_colors: ['sapphire'], type: 'location' },
            { id: '77_AZS', internal_name: 'dawson_basil\'s assistant', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '100_SSK', internal_name: 'emerald chromicon', count: 2, ink_colors: ['emerald'], type: 'item' },
            { id: '137_AZS', internal_name: 'b.e.n._eccentric robot', count: 3, ink_colors: ['sapphire'], type: 'character' },
            { id: '149_AZS', internal_name: 'wasabi_methodical engineer', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '156_AZS', internal_name: 'baymax_personal healthcare companion', count: 1, ink_colors: ['sapphire'], type: 'character' },
            { id: '138_AZS', internal_name: 'aunt cass_biggest fan', count: 3, ink_colors: ['sapphire'], type: 'character' },
            { id: '90_SSK', internal_name: 'clarabelle_contented wallflower', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '151_SSK', internal_name: 'ludwig von drake_self-proclaimed genius', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '140_AZS', internal_name: 'gadget hackwrench_brilliant bosun', count: 1, ink_colors: ['sapphire'], type: 'character' },
            { id: '26_AZS', internal_name: 'stitch_little trickster', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '83_AZS', internal_name: 'prince phillip_royal explorer', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '73_AZS', internal_name: 'go go tomago_darting dynamo', count: 1, ink_colors: ['emerald'], type: 'character' },
            { id: '75_AZS', internal_name: 'fred_mascot by day', count: 3, ink_colors: ['emerald'], type: 'character' },
            { id: '79_AZS', internal_name: 'basil_hypnotized mouse', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '74_AZS', internal_name: 'honey lemon_chemical genius', count: 2, ink_colors: ['emerald'], type: 'character' },
            { id: '95_AZS', internal_name: 'heffalumps and woozles', count: 2, ink_colors: ['emerald'], type: 'song' },
            { id: '98_AZS', internal_name: 'megabot', count: 2, ink_colors: ['emerald'], type: 'item' },
            { id: '97_AZS', internal_name: 'you came back', count: 1, ink_colors: ['emerald'], type: 'action' },
            { id: '146_AZS', internal_name: 'heihei_not-so-tricky chicken', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '145_AZS', internal_name: 'hiro hamada_robotics prodigy', count: 2, ink_colors: ['sapphire'], type: 'character' },
            { id: '151_AZS', internal_name: 'gadget hackwrench_perceptive mouse', count: 3, ink_colors: ['sapphire'], type: 'character' },
            { id: '154_AZS', internal_name: 'hiro hamada_team leader', count: 1, ink_colors: ['sapphire'], type: 'character' },
            { id: '158_AZS', internal_name: 'yokai_professor callaghan', count: 3, ink_colors: ['sapphire'], type: 'character' }
        ],
        ink_colors: ['emerald', 'sapphire']
    }
];

// MongoDB connection string (must include credentials and db name in the URI)
const MONGODB_URI = process.env.MONGODB_URI || '';
if (!MONGODB_URI) {
    throw new Error(
        'MONGODB_URI environment variable is required and must include credentials and database name in the URI.'
    );
}

async function populateDefaultDecks(): Promise<void> {
    let client: MongoClient | undefined;

    try {
        console.log('Connecting to MongoDB...');

        client = new MongoClient(MONGODB_URI);
        await client.connect();

        // Derive DB name from URI path
        const uri = new URL(MONGODB_URI);
        const dbNameFromUri = uri.pathname.replace(/^\/+/, '');
        if (!dbNameFromUri) {
            throw new Error(
                'MONGODB_URI must include a database name (e.g., \'mongodb://user:pass@host:27017/your-db\').'
            );
        }

        const db = client.db(dbNameFromUri);
        const decksCollection = db.collection('decks');

        console.log('Clearing existing default decks...');
        await decksCollection.deleteMany({ userId: 'default' });

        console.log('Inserting default decks...');

        // Convert mock decks to the format expected by MongoDB
        const defaultDecks: IDeckDataEntity[] = MOCK_STORED_DECKS.map((deck) => ({
            _id: uuid(),
            id: deck.deckID,
            userId: 'default',
            deck: {
                name: deck.name,
                favourite: deck.favourite,
                isBuiltInDeck: true,
                source: deck.source,
                setCode: deck.setCode,
                deckJSON: deck.deckJSON,
                ink_colors: deck.ink_colors
            }
        }));

        const result = await decksCollection.insertMany(defaultDecks as any);
        console.log(`Successfully inserted ${result.insertedCount} default decks`);

        // Verify the insertion
        const insertedDecks = await decksCollection.find({ userId: 'default' }).toArray();
        console.log(`Verification: Found ${insertedDecks.length} default decks in database`);

        const typedDecks = insertedDecks as unknown as { deck: { name: string; ink_colors: string[] } }[];
        typedDecks.forEach((deck) => {
            console.log(`- ${deck.deck.name} (${deck.deck.ink_colors.join(', ')})`);
        });

        // Populate bot decks (stored per bot user so variant preferences can be resolved)
        console.log('\nPopulating bot decks...');
        const botConfigs = [
            { userId: 'bot_ursula', name: 'Ursula - Bot Deck', botName: 'Ursula' },
            { userId: 'bot_scar', name: 'Scar - Bot Deck', botName: 'Scar' },
            { userId: 'bot_the_queen', name: 'The Queen - Bot Deck', botName: 'The Queen' },
        ];

        for (const { userId, name, botName } of botConfigs) {
            await decksCollection.deleteMany({ userId });

            const internalDeck = getDeckByName(botName);
            const inkColors = BOT_DECK_COLORS[internalDeck.deckID ?? ''] ?? [];

            const deckJSON = internalDeck.deck.map((entry) => ({
                id: entry.id,
                internal_name: entry.internalName,
                count: entry.count,
                ink_colors: [],
                type: entry.type.toLowerCase(),
            }));

            const botDeck: IDeckDataEntity = {
                _id: uuid(),
                id: internalDeck.deckID ?? `${userId}-deck1`,
                userId,
                deck: {
                    name,
                    favourite: false,
                    isBuiltInDeck: true,
                    source: 'Lorcana',
                    deckJSON,
                    ink_colors: inkColors,
                },
            };

            await decksCollection.insertOne(botDeck as any);
            console.log(`Inserted bot deck for ${userId} (${inkColors.join(', ')})`);
        }
    } catch (error) {
        console.error('Error populating default decks:', error);
        throw error;
    } finally {
        if (client) {
            await client.close();
            console.log('MongoDB connection closed');
        }
    }
}

// Run the script
if (require.main === module) {
    populateDefaultDecks()
        .then(() => {
            console.log('Default decks population completed successfully!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('Failed to populate default decks:', error);
            process.exit(1);
        });
}

export { populateDefaultDecks };
