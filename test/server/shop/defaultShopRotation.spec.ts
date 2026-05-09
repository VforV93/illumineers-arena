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

    it('startsAt is approximately now - 1 hour', () => {
        const expectedStart = new Date(FIXED_NOW.getTime() - 60 * 60 * 1000).toISOString();
        expect(rotation.startsAt).toBe(expectedStart);
    });

    it('endsAt is approximately now + 30 days', () => {
        const expectedEnd = new Date(FIXED_NOW.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString();
        expect(rotation.endsAt).toBe(expectedEnd);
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

    it('contains cardback.azurite-sea at priceTix 300 (Legendary rarity tier)', () => {
        const item = rotation.items.find((i) => i.itemKey === 'cardback.azurite-sea');
        if (!item) {
            fail('expected cardback.azurite-sea to be in rotation items');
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

    it('standard segment contains cardback.azurite-sea', () => {
        expect(rotation.segments.standard).toContain('cardback.azurite-sea');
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
