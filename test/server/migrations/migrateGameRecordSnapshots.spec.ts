/**
 * migrateGameRecordSnapshots.spec.ts
 *
 * Unit tests for the buildRewriteMap pure function. Live-Mongo iteration
 * is exercised manually via npm run migrate:game-snapshots [--dry-run].
 */

import { buildRewriteMap } from '../../../scripts/migrateGameRecordSnapshots';

describe('buildRewriteMap', () => {
    it('GS-1: emits a rewrite when current storageKey differs from old path', () => {
        const map = { 'old/path/a.webp': 'item.a' };
        const lookup = (key: string) => {
            if (key === 'item.a') {
                return { storageKey: 'new/path/a.webp' };
            }
            return undefined;
        };
        const { rewrites, unusableKeys } = buildRewriteMap(map, lookup);

        expect(rewrites.get('old/path/a.webp')).toBe('new/path/a.webp');
        expect(unusableKeys.length).toBe(0);
    });

    it('GS-2: skips entries where current storageKey equals old path (no-op)', () => {
        const map = { 'unchanged/path.webp': 'item.b' };
        const lookup = (key: string) => {
            if (key === 'item.b') {
                return { storageKey: 'unchanged/path.webp' };
            }
            return undefined;
        };
        const { rewrites, unusableKeys } = buildRewriteMap(map, lookup);

        expect(rewrites.size).toBe(0);
        expect(unusableKeys.length).toBe(0);
    });

    it('GS-3: marks entries as unusable when catalog item is missing', () => {
        const map = { 'old/path.webp': 'missing.key' };
        const lookup = (_key: string) => undefined;
        const { rewrites, unusableKeys } = buildRewriteMap(map, lookup);

        expect(rewrites.size).toBe(0);
        expect(unusableKeys.length).toBe(1);
        expect(unusableKeys[0]).toContain('missing.key');
    });

    it('GS-4: marks entries as unusable when catalog item has no storageKey', () => {
        const map = { 'old/path.webp': 'item.no-asset' };
        const lookup = (key: string) => {
            if (key === 'item.no-asset') {
                return { storageKey: undefined };
            }
            return undefined;
        };
        const { rewrites, unusableKeys } = buildRewriteMap(map, lookup);

        expect(rewrites.size).toBe(0);
        expect(unusableKeys.length).toBe(1);
    });

    it('GS-5: handles a mixed map with active + no-op + unusable entries', () => {
        const map = {
            'old/a.webp': 'item.a',
            'old/b.webp': 'item.b',
            'old/c.webp': 'item.missing',
            'old/d.webp': 'item.d',
        };
        const lookup = (key: string) => {
            if (key === 'item.a') {
                return { storageKey: 'new/a.webp' };
            }
            if (key === 'item.b') {
                return { storageKey: 'old/b.webp' };
            }
            if (key === 'item.d') {
                return { storageKey: 'new/d.webp' };
            }
            return undefined;
        };
        const { rewrites, unusableKeys } = buildRewriteMap(map, lookup);

        expect(rewrites.size).toBe(2);
        expect(rewrites.get('old/a.webp')).toBe('new/a.webp');
        expect(rewrites.get('old/d.webp')).toBe('new/d.webp');
        expect(unusableKeys.length).toBe(1);
    });

    it('GS-6: empty map yields empty rewrites', () => {
        const { rewrites, unusableKeys } = buildRewriteMap({}, () => undefined);

        expect(rewrites.size).toBe(0);
        expect(unusableKeys.length).toBe(0);
    });
});
