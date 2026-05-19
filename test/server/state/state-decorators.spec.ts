import { statePrimitive, statePrimitiveSetOnce, stateRefRequired, stateValue } from '../../../server/game/core/state/state-decorators';
import { registerState, registerStateBase } from '../../../server/game/core/state/class-decorators';

// Minimal fake mirroring the relevant slice of GameObjectBase for decorator-only testing.
@registerStateBase()
abstract class FakeGoBase {
    public state: Record<string, unknown> = {};
}

@registerState({ copyMode: 'deep', autoInitialize: false })
class Foo extends FakeGoBase {
    // @ts-expect-error: FakeGoBase does not extend GameObjectBase, but at runtime the
    // decorator only accesses this.state which FakeGoBase provides.
    @statePrimitive() public accessor n: number = 0;
    // @ts-expect-error: same synthetic-base caveat as above.
    @statePrimitive() public accessor name: string = 'unset';
    // @ts-expect-error: same synthetic-base caveat as above.
    @stateValue<{ tags: string[] }>() public accessor meta: { tags: string[] } = { tags: [] };
}

describe('@statePrimitive', () => {
    it('reads and writes through state', () => {
        const f = new Foo();
        expect(f.state.n).toBe(0);
        f.n = 7;
        expect(f.state.n).toBe(7);
        expect(f.n).toBe(7);
    });

    it('works for string fields too', () => {
        const f = new Foo();
        f.name = 'goofy';
        expect(f.state.name).toBe('goofy');
        expect(f.name).toBe('goofy');
    });
});

describe('@stateValue', () => {
    it('structured-clones on init and on set, isolating callers', () => {
        const f = new Foo();
        const tagsRef: { tags: string[] } = { tags: ['a', 'b'] };
        f.meta = tagsRef;

        // Mutating the original after assignment must not affect state.
        tagsRef.tags.push('mutated-after-set');

        expect(f.state.meta).toEqual({ tags: ['a', 'b'] });
        expect((f.meta as { tags: string[] }).tags).toEqual(['a', 'b']);
    });

    it('handles undefined gracefully', () => {
        const f = new Foo();
        // The accessor type is non-undefined here, but assigning `undefined` should not throw.
        // We test via type-cast since the contract permits undefined-valued state.
        (f as unknown as { meta: undefined }).meta = undefined;
        expect(f.state.meta).toBeUndefined();
    });
});

describe('@stateRefRequired', () => {
    type FakeLookup = string | { uuid: string } | null | undefined;

    function makeFakeRegistry() {
        const map = new Map<string, unknown>();
        return {
            register(uuid: string, obj: { uuid: string }) {
                obj.uuid = uuid;
                map.set(uuid, obj);
                return obj;
            },
            game: {
                gameObjectManager: {
                    get(idOrRef: FakeLookup) {
                        if (idOrRef == null) {
                            return null;
                        }
                        const uuid = typeof idOrRef === 'string' ? idOrRef : idOrRef.uuid;
                        return map.get(uuid) ?? null;
                    },
                },
            },
        };
    }

    @registerStateBase()
    abstract class FakeRefBase {
        public state: Record<string, unknown> = {};
        public game: { gameObjectManager: { get: (idOrRef: FakeLookup) => unknown } } = undefined as never;
    }

    @registerState({ copyMode: 'shallow', autoInitialize: false })
    class HostFake extends FakeRefBase {
        // @ts-expect-error: FakeRefBase does not extend GameObjectBase; runtime path only reads `state`.
        @stateRefRequired<{ uuid: string }>() public accessor target!: { uuid: string };
    }

    it('throws when read before being set', () => {
        const reg = makeFakeRegistry();
        const host = new HostFake();
        host.game = reg.game;
        expect(() => host.target).toThrow();
    });

    it('returns the resolved instance after assignment', () => {
        const reg = makeFakeRegistry();
        const host = new HostFake();
        host.game = reg.game;

        // Decorator now calls go.getObjectId() (string), not go.getRef() (object).
        const registered: { uuid: string; getObjectId: () => string } = {
            uuid: 'go-1',
            getObjectId: () => 'go-1',
        };
        const obj = reg.register('go-1', registered);
        host.target = obj;

        expect(host.target).toBe(obj);
        // State now stores the GameObjectId string directly, not a ref object.
        expect(host.state['target']).toBe('go-1');
    });

    it('throws when state ref is set but resolves to null (stale ref)', () => {
        const reg = makeFakeRegistry();
        const host = new HostFake();
        host.game = reg.game;

        // Manually inject a stale id string the registry won't resolve.
        host.state['target'] = 'missing';

        expect(() => host.target).toThrow();
    });
});

describe('parent-class decorator inheritance', () => {
    @registerStateBase()
    abstract class SyntheticParent {
        public state: Record<string, unknown> = {};
        // @ts-expect-error: synthetic-base caveat — runtime only needs `state` (and `game` for refs).
        @statePrimitive() public accessor parentField: string = 'p-default';
    }

    @registerState({ copyMode: 'shallow', autoInitialize: false })
    class SyntheticChild extends SyntheticParent {
        // @ts-expect-error: same synthetic-base caveat.
        @statePrimitive() public accessor childField: number = 0;
    }

    it('child instance reads default values for both parent and child decorated fields', () => {
        const c = new SyntheticChild();
        expect(c.parentField).toBe('p-default');
        expect(c.childField).toBe(0);
        expect(c.state['parentField']).toBe('p-default');
        expect(c.state['childField']).toBe(0);
    });

    it('child can write through inherited parent accessor and own accessor', () => {
        const c = new SyntheticChild();

        c.parentField = 'set-via-child';
        c.childField = 42;

        expect(c.parentField).toBe('set-via-child');
        expect(c.childField).toBe(42);
        expect(c.state['parentField']).toBe('set-via-child');
        expect(c.state['childField']).toBe(42);
    });

    it('parent and child metadata are both walked when restoring state', () => {
        const c = new SyntheticChild();
        c.parentField = 'before-restore';
        c.childField = 99;

        // Snapshot then mutate then restore by directly updating state (mirrors what setState does).
        const snapshot = JSON.parse(JSON.stringify(c.state));
        c.parentField = 'mutated';
        c.childField = 0;
        c.state['parentField'] = snapshot.parentField;
        c.state['childField'] = snapshot.childField;

        expect(c.parentField).toBe('before-restore');
        expect(c.childField).toBe(99);
    });
});

describe('@statePrimitiveSetOnce', () => {
    @registerStateBase()
    abstract class SetOnceBase {
        public state: Record<string, unknown> = {};
    }

    @registerState({ copyMode: 'shallow', autoInitialize: false })
    class SetOnceHost extends SetOnceBase {
        // @ts-expect-error: synthetic-base caveat — runtime only needs `state`.
        @statePrimitiveSetOnce<string>() public accessor token!: string;
    }

    it('allows the first assignment when state value is undefined', () => {
        const h = new SetOnceHost();
        expect(h.state['token']).toBeUndefined();

        h.token = 'first-write';

        expect(h.token).toBe('first-write');
        expect(h.state['token']).toBe('first-write');
    });

    it('throws on a second assignment after the first', () => {
        const h = new SetOnceHost();
        h.token = 'first-write';

        expect(() => {
            h.token = 'second-write';
        }).toThrow();
        expect(h.token).toBe('first-write');
    });

    it('allows direct state-bag mutation to bypass the setter (snapshot restore path)', () => {
        const h = new SetOnceHost();
        h.token = 'initial';

        // Simulate a snapshot restore writing directly to state (this is what copyState does).
        h.state['token'] = 'restored-via-state';

        // The accessor read returns the restored value.
        expect(h.token).toBe('restored-via-state');

        // After the direct state mutation, the accessor setter still throws because state has a value.
        expect(() => {
            h.token = 'set-after-restore';
        }).toThrow();
    });
});
