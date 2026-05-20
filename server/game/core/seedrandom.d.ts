declare module 'seedrandom' {
    interface PRNG {
        (): number;
        state(): object;
    }

    function seedrandom(
        seed?: string | null,
        opts?: { state?: true | object }
    ): PRNG;

    export = seedrandom;
}
