import { UndoArray, UndoMap, UndoSet } from '../../../server/game/core/state/proxy-collections';

interface FakeGo {
    readonly uuid: string; readonly tag: string;
}

function makeRegistry(): { register: (uuid: string, tag: string) => FakeGo; resolve: (id: string) => FakeGo } {
    const map = new Map<string, FakeGo>();
    return {
        register: (uuid, tag) => {
            const go = { uuid, tag };
            map.set(uuid, go);
            return go;
        },
        resolve: (id) => {
            const go = map.get(id);
            if (!go) {
                throw new Error(`unknown id ${id}`);
            }
            return go;
        },
    };
}

describe('UndoArray', () => {
    it('mirrors push/pop/shift/unshift/splice/reverse into the state array', () => {
        let state: string[] = [];
        const reg = makeRegistry();
        const a = reg.register('a', 'A');
        const b = reg.register('b', 'B');
        const c = reg.register('c', 'C');

        const arr = new UndoArray<FakeGo>(
            () => state,
            (next) => {
                state = next;
            },
            reg.resolve
        );

        expect(arr.length).toBe(0);
        expect(arr.push(a, b)).toBe(2);
        expect(state).toEqual(['a', 'b']);

        expect(arr.pop()?.uuid).toBe('b');
        expect(state).toEqual(['a']);

        expect(arr.unshift(c)).toBe(2);
        expect(state).toEqual(['c', 'a']);

        expect(arr.shift()?.uuid).toBe('c');
        expect(state).toEqual(['a']);

        const removed = arr.splice(0, 1, b, c);
        expect(removed.map((x) => x.uuid)).toEqual(['a']);
        expect(state).toEqual(['b', 'c']);

        arr.reverse();
        expect(state).toEqual(['c', 'b']);

        expect(arr.toArray().map((x) => x.tag)).toEqual(['C', 'B']);
        expect(arr.indexOf(b)).toBe(1);
        expect(arr.includes(a)).toBe(false);
    });
});

describe('UndoMap', () => {
    it('mirrors set/delete/clear into the state map', () => {
        let state = new Map<string, string>();
        const reg = makeRegistry();
        const x = reg.register('x', 'X');
        const y = reg.register('y', 'Y');

        const m = new UndoMap<string, FakeGo>(
            () => state,
            (next) => {
                state = next;
            },
            reg.resolve
        );

        expect(m.size).toBe(0);
        m.set('first', x).set('second', y);
        expect(state.get('first')).toBe('x');
        expect(state.get('second')).toBe('y');
        expect(m.get('first')?.tag).toBe('X');
        expect(m.has('second')).toBe(true);

        expect(m.delete('first')).toBe(true);
        expect(state.has('first')).toBe(false);

        m.clear();
        expect(state.size).toBe(0);
    });
});

describe('UndoSet', () => {
    it('mirrors add/delete/clear into the state set', () => {
        let state = new Set<string>();
        const reg = makeRegistry();
        const v1 = reg.register('1', 'one');
        const v2 = reg.register('2', 'two');

        const s = new UndoSet<FakeGo>(
            () => state,
            (next) => {
                state = next;
            },
            reg.resolve
        );

        s.add(v1).add(v2)
            .add(v1);
        expect(state.size).toBe(2);
        expect(s.has(v1)).toBe(true);

        expect(s.delete(v1)).toBe(true);
        expect(state.has('1')).toBe(false);

        s.clear();
        expect(state.size).toBe(0);
    });
});
