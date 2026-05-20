import seedrandom from 'seedrandom';

/** Opaque PRNG state — must be structuredClone-safe and v8-serialize-safe. */
export type SeedrandomState = object;

export interface IRandomness<TRngState = SeedrandomState> {

    /** Current internal state — opaque to consumers. */
    readonly rngState: TRngState;

    /** Next double in [0, 1); advances state. */
    next(): number;

    /** Restore a state previously read from `rngState`. */
    restore(state: TRngState): void;

    /** Reseed with a fresh seed. */
    reseed(seed?: string): void;
}

interface SeedrandomPRNG {
    (): number;
    state(): object;
}

/**
 * Default IRandomness implementation backed by `seedrandom` v3.
 *
 * The constructor (and reseed) opt into seedrandom's `state: true` mode so the
 * generator exposes a `.state()` method returning a serializable object that
 * can be round-tripped via `restore()`.
 */
export class SeedrandomRandomness implements IRandomness<SeedrandomState> {
    private gen: SeedrandomPRNG;

    public constructor(seed?: string) {
        this.gen = seedrandom(seed, { state: true }) as SeedrandomPRNG;
    }

    public get rngState(): SeedrandomState {
        return this.gen.state();
    }

    public next(): number {
        return this.gen();
    }

    public restore(state: SeedrandomState): void {
        // seedrandom v3: passing { state: <object> } recreates a generator at that state.
        // The seed argument is irrelevant when a state is provided.
        this.gen = seedrandom('', { state }) as SeedrandomPRNG;
    }

    public reseed(seed?: string): void {
        this.gen = seedrandom(seed, { state: true }) as SeedrandomPRNG;
    }
}
