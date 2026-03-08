import { MongoClient } from 'mongodb';
import process from 'process';

// Declarations to avoid TS errors when Node types are not available in this context
/* eslint-disable @typescript-eslint/no-explicit-any */
declare const require: any;
declare const module: any;
/* eslint-enable @typescript-eslint/no-explicit-any */
import { v4 as uuid } from 'uuid';
import type { IDeckDataEntity } from '../server/services/MongoDBInterfaces';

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
        name: 'fabled B',
        favourite: false,
        deckID: 'builtin-fabled-b',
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
        name: 'fabled A',
        favourite: false,
        deckID: 'builtin-fabled-a',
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
        deckID: 'builtin-whispers-b',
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
        deckID: 'builtin-whispers-a',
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
            },
            stats: {
                wins: 0,
                losses: 0,
                draws: 0,
                statsByMatchup: []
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
