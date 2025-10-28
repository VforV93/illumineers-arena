import { MongoClient } from 'mongodb';
import { v4 as uuid } from 'uuid';
import type { IDeckDataEntity } from '../server/services/MongoDBInterfaces';

// Mock deck data from mock.ts
const MOCK_STORED_DECKS = [
    {
        name: 'Vincent Desiderio',
        favourite: true,
        deckID: 'mock-deck-alpha',
        deckLinkID: 'mock-deck-alpha',
        source: 'Lorcana',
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
                id: '201_FAB',
                internal_name: 'strength of a raging fire',
                count: 4,
                ink_colors: ['steel'],
                type: 'song'
            },
            {
                id: '40_FAB',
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
                id: '181_FAB',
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
        deckLinkID: 'mock-deck-beta',
        source: 'Lorcana',
        deckJSON: [
            {
                id: '153_SSK',
                internal_name: 'basil_practiced detective',
                count: 3,
                ink_colors: ['sapphire'],
                type: 'character'
            },
            {
                id: '40_FAB',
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
                id: '36_FAB',
                internal_name: 'rafiki_mystical fighter',
                count: 3,
                ink_colors: ['amethyst'],
                type: 'character'
            },
            {
                id: '50_FAB',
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
                id: '166_FAB',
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
                id: '60_FAB',
                internal_name: 'second star to the right',
                count: 1,
                ink_colors: ['amethyst'],
                type: 'song'
            }
        ],
        ink_colors: ['sapphire', 'amethyst']
    }
];

// MongoDB connection string - update this to match your setup
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/illumineneers-global';
const DB_NAME = process.env.DB_NAME || 'illumineneers-global';

// MongoDB authentication options
const MONGODB_USERNAME = process.env.MONGODB_USERNAME || 'illumineneers-user';
const MONGODB_PASSWORD = process.env.MONGODB_PASSWORD || 'illumineneers-password';
const MONGODB_AUTH_DB = process.env.MONGODB_AUTH_DB || 'admin';

async function populateDefaultDecks(): Promise<void> {
    let client: MongoClient | undefined;

    try {
        console.log('Connecting to MongoDB...');

        // Build connection options
        const connectionOptions: any = {};

        // Add authentication if credentials are provided
        if (MONGODB_USERNAME && MONGODB_PASSWORD) {
            connectionOptions.auth = {
                username: MONGODB_USERNAME,
                password: MONGODB_PASSWORD
            };
            connectionOptions.authSource = MONGODB_AUTH_DB;
            console.log(`Using authentication for user: ${MONGODB_USERNAME}`);
        } else {
            console.log('No authentication credentials provided - using unauthenticated connection');
        }

        client = new MongoClient(MONGODB_URI, connectionOptions);
        await client.connect();

        const db = client.db(DB_NAME);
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
                isStructuredDeck: true,
                deckLink: `https://example.com/deck/${deck.deckID}`,
                deckLinkID: deck.deckLinkID,
                source: deck.source,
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

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        insertedDecks.forEach((deck: any) => {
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
