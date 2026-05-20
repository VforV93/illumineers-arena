import { PerGameUndoLimit, UnlimitedUndoLimit } from '../../../server/game/core/snapshot/UndoLimit';

describe('UnlimitedUndoLimit', () => {
    it('never reports the limit as reached', () => {
        const limit = new UnlimitedUndoLimit();
        expect(limit.hasReachedLimit('p1')).toBe(false);
    });

    it('still reports false after many incrementUses calls', () => {
        const limit = new UnlimitedUndoLimit();
        for (let i = 0; i < 100; i++) {
            limit.incrementUses('p1');
        }
        expect(limit.hasReachedLimit('p1')).toBe(false);
    });

    it('isPerGameLimit returns false', () => {
        const limit = new UnlimitedUndoLimit();
        expect(limit.isPerGameLimit()).toBe(false);
    });

    it('reset is a no-op and does not throw', () => {
        const limit = new UnlimitedUndoLimit();
        limit.incrementUses('p1');
        limit.reset();
        expect(limit.hasReachedLimit('p1')).toBe(false);
    });
});

describe('PerGameUndoLimit(1)', () => {
    it('is not at limit initially', () => {
        const limit = new PerGameUndoLimit(1);
        expect(limit.hasReachedLimit('p1')).toBe(false);
    });

    it('reaches limit after one incrementUses for the same player', () => {
        const limit = new PerGameUndoLimit(1);
        limit.incrementUses('p1');
        expect(limit.hasReachedLimit('p1')).toBe(true);
    });

    it('tracks limit independently per player', () => {
        const limit = new PerGameUndoLimit(1);
        limit.incrementUses('p1');
        expect(limit.hasReachedLimit('p2')).toBe(false);
    });

    it('reset clears state for all players', () => {
        const limit = new PerGameUndoLimit(1);
        limit.incrementUses('p1');
        limit.incrementUses('p2');
        limit.reset();
        expect(limit.hasReachedLimit('p1')).toBe(false);
        expect(limit.hasReachedLimit('p2')).toBe(false);
    });

    it('isPerGameLimit returns true', () => {
        const limit = new PerGameUndoLimit(1);
        expect(limit.isPerGameLimit()).toBe(true);
    });

    it('exposes max as 1', () => {
        const limit = new PerGameUndoLimit(1);
        expect(limit.max).toBe(1);
    });
});

describe('PerGameUndoLimit(3)', () => {
    it('does not reach limit before 3 increments', () => {
        const limit = new PerGameUndoLimit(3);
        limit.incrementUses('p1');
        expect(limit.hasReachedLimit('p1')).toBe(false);
        limit.incrementUses('p1');
        expect(limit.hasReachedLimit('p1')).toBe(false);
    });

    it('reaches limit exactly at 3 increments', () => {
        const limit = new PerGameUndoLimit(3);
        limit.incrementUses('p1');
        limit.incrementUses('p1');
        limit.incrementUses('p1');
        expect(limit.hasReachedLimit('p1')).toBe(true);
    });
});
