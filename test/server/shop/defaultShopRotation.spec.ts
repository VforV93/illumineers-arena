/**
 * defaultShopRotation.spec.ts
 *
 * Unit tests for the pure builder in server/data/defaultShopRotation.ts.
 * No MongoDB required.
 */

import { buildDefaultShopRotation } from '../../../server/data/defaultShopRotation';

describe('buildDefaultShopRotation', () => {
    const FIXED_NOW = new Date('2026-05-07T12:00:00.000Z');
    let rotation: ReturnType<typeof buildDefaultShopRotation>;

    beforeEach(() => {
        rotation = buildDefaultShopRotation(FIXED_NOW);
    });

    it('sets version to 1 and isActive to true', () => {
        expect(rotation.version).toBe(1);
        expect(rotation.isActive).toBe(true);
    });

    it('sets rotationId to dev:default', () => {
        expect(rotation.rotationId).toBe('dev:default');
    });

    it('startsAt is Monday 00:00 UTC of the week containing now', () => {
        // FIXED_NOW is 2026-05-07 (Thursday UTC); week starts 2026-05-04
        expect(rotation.startsAt).toBe('2026-05-04T00:00:00.000Z');
    });

    it('endsAt is the following Monday 00:00 UTC (exclusive end after Sunday)', () => {
        expect(rotation.endsAt).toBe('2026-05-11T00:00:00.000Z');
    });

    it('on a Tuesday, window is previous Monday 00:00 through next Monday 00:00 UTC', () => {
        const tuesday = new Date('2026-05-12T14:30:00.000Z');
        const r = buildDefaultShopRotation(tuesday);
        expect(r.startsAt).toBe('2026-05-11T00:00:00.000Z');
        expect(r.endsAt).toBe('2026-05-18T00:00:00.000Z');
    });

    it('rotation is immediately active (startsAt < now < endsAt)', () => {
        const now = FIXED_NOW.getTime();
        const starts = new Date(rotation.startsAt).getTime();
        const ends = new Date(rotation.endsAt).getTime();
        expect(starts).toBeLessThan(now);
        expect(ends).toBeGreaterThan(now);
    });

    it('contains exactly 3 items', () => {
        expect(rotation.items.length).toBe(3);
    });

    it('contains cardback.default at priceTix 30 (Common rarity tier)', () => {
        const item = rotation.items.find((i) => i.itemKey === 'cardback.default');
        if (!item) {
            fail('expected cardback.default to be in rotation items');
            return;
        }
        expect(item.priceTix).toBe(30);
    });

    it('contains cardback.flowers at priceTix 300 (Legendary rarity tier)', () => {
        const item = rotation.items.find((i) => i.itemKey === 'cardback.flowers');
        if (!item) {
            fail('expected cardback.flowers to be in rotation items');
            return;
        }
        expect(item.priceTix).toBe(300);
    });

    it('contains cardback.whispers-in-the-well at priceTix 300 (Legendary rarity tier)', () => {
        const item = rotation.items.find((i) => i.itemKey === 'cardback.whispers-in-the-well');
        if (!item) {
            fail('expected cardback.whispers-in-the-well to be in rotation items');
            return;
        }
        expect(item.priceTix).toBe(300);
    });

    it('featured segment contains cardback.default', () => {
        expect(rotation.segments.featured).toContain('cardback.default');
    });

    it('standard segment contains cardback.flowers', () => {
        expect(rotation.segments.standard).toContain('cardback.flowers');
    });

    it('premium segment contains cardback.whispers-in-the-well', () => {
        expect(rotation.segments.premium).toContain('cardback.whispers-in-the-well');
    });

    it('all items have soldCount: 0', () => {
        for (const item of rotation.items) {
            expect(item.soldCount).toBe(0);
        }
    });

    it('all items have perUserLimit: 1', () => {
        for (const item of rotation.items) {
            expect(item.perUserLimit).toBe(1);
        }
    });

    it('createdAt and updatedAt equal the provided now timestamp', () => {
        const expectedIso = FIXED_NOW.toISOString();
        expect(rotation.createdAt).toBe(expectedIso);
        expect(rotation.updatedAt).toBe(expectedIso);
    });

    it('uses current time when no argument is provided', () => {
        const before = Date.now();
        const r = buildDefaultShopRotation();
        const after = Date.now();
        const createdAt = new Date(r.createdAt).getTime();
        expect(createdAt).toBeGreaterThanOrEqual(before);
        expect(createdAt).toBeLessThanOrEqual(after);
    });
});
