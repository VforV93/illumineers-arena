import { SeedrandomRandomness } from '../../server/game/core/Randomness';

describe('SeedrandomRandomness', () => {
    it('produces the same sequence for the same seed', () => {
        const a = new SeedrandomRandomness('seed-x');
        const b = new SeedrandomRandomness('seed-x');
        for (let i = 0; i < 10; i++) {
            expect(a.next()).toBe(b.next());
        }
    });

    it('produces a different sequence for different seeds', () => {
        const a = new SeedrandomRandomness('alpha');
        const b = new SeedrandomRandomness('beta');
        let allEqual = true;
        for (let i = 0; i < 10; i++) {
            if (a.next() !== b.next()) {
                allEqual = false;
                break;
            }
        }
        expect(allEqual).toBe(false);
    });

    it('round-trips state via rngState + restore', () => {
        const r = new SeedrandomRandomness('rt');
        // Burn a few values then capture state.
        for (let i = 0; i < 3; i++) {
            r.next();
        }
        const state = r.rngState;
        const expected = [r.next(), r.next(), r.next()];

        // Reset by restoring captured state and verify identical sequence.
        r.restore(state);
        const actual = [r.next(), r.next(), r.next()];

        expect(actual).toEqual(expected);
    });

    it('reseed produces a new sequence', () => {
        const r = new SeedrandomRandomness('first');
        const before = [r.next(), r.next()];
        r.reseed('second');
        const after = [r.next(), r.next()];
        expect(after).not.toEqual(before);
    });

    it('rngState is structuredClone-safe (snapshot prerequisite)', () => {
        const r = new SeedrandomRandomness('clone');
        for (let i = 0; i < 5; i++) {
            r.next();
        }
        const state = r.rngState;
        // structuredClone should not throw and should produce a value usable in restore.
        const cloned = structuredClone(state);
        const expected = [r.next(), r.next()];

        const r2 = new SeedrandomRandomness('different-seed');
        r2.restore(cloned);
        const actual = [r2.next(), r2.next()];
        expect(actual).toEqual(expected);
    });
});
