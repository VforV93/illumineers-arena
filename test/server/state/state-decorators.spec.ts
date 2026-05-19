import { statePrimitive, stateValue } from '../../../server/game/core/state/state-decorators';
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
