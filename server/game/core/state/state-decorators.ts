import type { GameObjectBase, GameObjectId } from '../GameObjectBase';
import * as Contract from '../utils/Contract';
import { UndoArray, UndoMap, UndoSet } from './proxy-collections';

/**
 * State decorator metadata captured per (class, property).
 */
export type StateFieldKind = 'primitive' | 'value' | 'ref' | 'refArray' | 'refMap' | 'refSet' | 'refRecord';

export interface StateFieldMeta {
    kind: StateFieldKind;
    propertyKey: string;
}

/**
 * Per-class registry of decorated field metadata, keyed by the class's [Symbol.metadata] object.
 * The TC39 decorator runtime makes [Symbol.metadata] available to decorator context as
 * `context.metadata` — we attach our list to a dedicated symbol on it.
 */
const STATE_FIELDS = Symbol('illumineers.stateFields');

interface MetaWithFields {
    [STATE_FIELDS]?: StateFieldMeta[];
}

function recordField(metadata: object, meta: StateFieldMeta): void {
    const m = metadata as MetaWithFields;
    if (!m[STATE_FIELDS]) {
        m[STATE_FIELDS] = [];
    }
    m[STATE_FIELDS].push(meta);
}

export function getStateFieldsForClass(cls: { [Symbol.metadata]?: object | null } | null | undefined): StateFieldMeta[] {
    if (!cls) {
        return [];
    }
    const meta = cls[Symbol.metadata] as MetaWithFields | null | undefined;
    return meta?.[STATE_FIELDS] ?? [];
}

interface StateHolder {
    state: Record<string, unknown>;
    game: { gameObjectManager: { get: (idOrRef: GameObjectId | null | undefined) => GameObjectBase | null } };
}

function asStateHolder(self: object): StateHolder {
    return self as unknown as StateHolder;
}

function idOf(go: GameObjectBase | null | undefined): GameObjectId | null {
    return go == null ? null : go.getObjectId();
}

/**
 * @statePrimitive — for string | number | boolean fields stored directly in state.
 * Use as: `@statePrimitive() accessor count = 0;`
 */
export function statePrimitive() {
    return function <This extends GameObjectBase, Value>(
        _target: ClassAccessorDecoratorTarget<This, Value>,
        context: ClassAccessorDecoratorContext<This, Value>
    ): ClassAccessorDecoratorResult<This, Value> {
        const key = String(context.name);
        if (context.metadata) {
            recordField(context.metadata, { kind: 'primitive', propertyKey: key });
        }
        return {
            get(): Value {
                return asStateHolder(this).state[key] as Value;
            },
            set(value: Value): void {
                asStateHolder(this).state[key] = value as unknown;
            },
            init(value: Value): Value {
                asStateHolder(this).state[key] = value as unknown;
                return value;
            },
        };
    };
}

/**
 * @statePrimitiveSetOnce<T>() — set-once primitive field. Asserts the current state value is
 * null/undefined before allowing a set. Use for fields that have a one-time-write invariant
 * (e.g. uuid assigned at registration time).
 *
 * Storage: identical to @statePrimitive — state holds the primitive directly. The decorator's
 * set() asserts via Contract.assertIsNullLike. init() does NOT count as a "set" — it bypasses
 * the assertion so default initialization works. setState/copyState write directly to state and
 * also bypass the setter, which is correct (snapshot restore must succeed regardless of prior value).
 */
export function statePrimitiveSetOnce<Value>() {
    return function <This extends GameObjectBase>(
        _target: ClassAccessorDecoratorTarget<This, Value>,
        context: ClassAccessorDecoratorContext<This, Value>
    ): ClassAccessorDecoratorResult<This, Value> {
        const key = String(context.name);
        if (context.metadata) {
            recordField(context.metadata, { kind: 'primitive', propertyKey: key });
        }
        return {
            get(): Value {
                return asStateHolder(this).state[key] as Value;
            },
            set(value: Value): void {
                const current = asStateHolder(this).state[key];
                Contract.assertIsNullLike(
                    current,
                    `Tried to set '${key}' but it already has value: ${String(current)}`
                );
                asStateHolder(this).state[key] = value as unknown;
            },
            init(value: Value): Value {
                // Initial value (often undefined for `accessor uuid!: T;` declarations) goes
                // straight to state. This does NOT count as a "set" — the constructor body's
                // first real assignment via the setter will then satisfy the null-like check.
                asStateHolder(this).state[key] = value as unknown;
                return value;
            },
        };
    };
}

/**
 * @stateValue — for any structured-clone-safe non-GO value (objects, arrays of primitives, Maps/Sets of primitives).
 * Stored via structuredClone on set/init to keep state isolated from caller-held references.
 */
export function stateValue<Value>() {
    return function <This extends GameObjectBase>(
        _target: ClassAccessorDecoratorTarget<This, Value>,
        context: ClassAccessorDecoratorContext<This, Value>
    ): ClassAccessorDecoratorResult<This, Value> {
        const key = String(context.name);
        if (context.metadata) {
            recordField(context.metadata, { kind: 'value', propertyKey: key });
        }
        return {
            get(): Value {
                return asStateHolder(this).state[key] as Value;
            },
            set(value: Value): void {
                asStateHolder(this).state[key] = value === undefined ? undefined : structuredClone(value);
            },
            init(value: Value): Value {
                asStateHolder(this).state[key] = value === undefined ? undefined : structuredClone(value);
                return value;
            },
        };
    };
}

/**
 * @stateRef<T extends GameObjectBase>() — single GO ref. Stored as a GameObjectId in state, resolved on get.
 */
export function stateRef<T extends GameObjectBase>() {
    return function <This extends GameObjectBase>(
        _target: ClassAccessorDecoratorTarget<This, T | null>,
        context: ClassAccessorDecoratorContext<This, T | null>
    ): ClassAccessorDecoratorResult<This, T | null> {
        const key = String(context.name);
        if (context.metadata) {
            recordField(context.metadata, { kind: 'ref', propertyKey: key });
        }
        return {
            get(): T | null {
                const id = asStateHolder(this).state[key] as GameObjectId | null | undefined;
                if (!id) {
                    return null;
                }
                return asStateHolder(this).game.gameObjectManager.get(id) as T | null;
            },
            set(value: T | null): void {
                asStateHolder(this).state[key] = idOf(value);
            },
            init(value: T | null): T | null {
                // Subclass accessors run `init` after `super()` returns. If a mixin/base
                // constructor already populated this slot (e.g. `callSetupWithRegistrar` during
                // `super`), `init(undefined)` must not wipe it — unlike `set(null)` / `init(null)`.
                if (value === undefined) {
                    return value;
                }
                asStateHolder(this).state[key] = idOf(value);
                return value;
            },
        };
    };
}

/**
 * @stateRefRequired<T extends GameObjectBase>() — single GO ref with a non-null contract.
 *
 * Like @stateRef, but the getter asserts the ref is set and resolves to a live GameObject.
 * Use this when the field is an INVARIANT (e.g. constructed in the owning class's constructor
 * and never unset). Lets callers treat the public getter as `T` (not `T | null`) without
 * adding a guard at every call site.
 *
 * Storage: identical to @stateRef — state holds a GameObjectId. The decorator's set() and
 * init() accept null/undefined for construction sequencing; only get() asserts.
 */
export function stateRefRequired<T extends GameObjectBase>() {
    return function <This extends GameObjectBase>(
        _target: ClassAccessorDecoratorTarget<This, T>,
        context: ClassAccessorDecoratorContext<This, T>
    ): ClassAccessorDecoratorResult<This, T> {
        const key = String(context.name);
        if (context.metadata) {
            recordField(context.metadata, { kind: 'ref', propertyKey: key });
        }
        return {
            get(): T {
                const id = asStateHolder(this).state[key] as GameObjectId | null | undefined;
                Contract.assertNotNullLike(id, `Required state ref '${key}' is unset`);
                const resolved = asStateHolder(this).game.gameObjectManager.get(id) as T | null;
                Contract.assertNotNullLike(resolved, `Required state ref '${key}' did not resolve`);
                return resolved;
            },
            set(value: T): void {
                asStateHolder(this).state[key] = idOf(value);
            },
            init(value: T): T {
                // Accept null so the constructor can defer assignment; skip undefined so a value
                // written during `super()` (before this accessor's init runs) is preserved.
                if (value === undefined) {
                    return value;
                }
                asStateHolder(this).state[key] = value == null ? null : idOf(value);
                return value;
            },
        };
    };
}

/**
 * @stateRefArray<T extends GameObjectBase>() — array of GO refs. Returns a fresh resolved array on get.
 *
 * Null-aware: setting the field to `null` stores null in state (preserving the null sentinel for
 * fields that use null to mean "not registered"). The getter returns null when state is null.
 * This mirrors forceteki's createIdArray behaviour where null values pass through as-is.
 *
 * The decorator implementation uses `any` to accept both `T[]` and `T[] | null` field
 * declarations without TypeScript overload complexity.
 */
// The stateRefArray/stateRefMap/stateRefSet decorators intentionally use `any` for their
// ClassAccessorDecorator target/result types so they can accept both nullable and non-nullable
// field declarations (e.g. `T[] | null` and `T[]`) without requiring separate overloads.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyAccessorTarget = ClassAccessorDecoratorTarget<any, any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyAccessorContext = ClassAccessorDecoratorContext<any, any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyAccessorResult = ClassAccessorDecoratorResult<any, any>;

export function stateRefArray<T extends GameObjectBase>() {
    return function (
        _target: AnyAccessorTarget,
        context: AnyAccessorContext
    ): AnyAccessorResult {
        const key = String(context.name);
        if (context.metadata) {
            recordField(context.metadata, { kind: 'refArray', propertyKey: key });
        }
        return {
            get(): T[] | null {
                const raw = asStateHolder(this).state[key];
                if (raw === null) {
                    // Explicit null stored in state — field was set to null (e.g. "not registered").
                    return null;
                }
                const ids = (raw as GameObjectId[] | undefined) ?? [];
                const mgr = asStateHolder(this).game.gameObjectManager;
                return ids.map((id) => mgr.get(id)).filter((x): x is T => !!x);
            },
            set(value: T[] | null): void {
                if (value === null) {
                    asStateHolder(this).state[key] = null;
                } else {
                    asStateHolder(this).state[key] = (value ?? []).map((g) => g.getObjectId());
                }
            },
            init(value: T[] | null | undefined): T[] | null {
                if (value === null) {
                    asStateHolder(this).state[key] = null;
                    return null;
                }
                const arr = value ?? [];
                asStateHolder(this).state[key] = arr.map((g) => g.getObjectId());
                return arr;
            },
        };
    };
}

/**
 * @stateRefMap<K, V extends GameObjectBase>() — Map of GO refs backed by an {@link UndoMap}.
 *
 * The returned {@link UndoMap} is a live proxy: every mutating call (`.set`, `.delete`, `.clear`)
 * writes through to `state[key]` immediately, so undo/rollback sees all changes. This mirrors
 * forceteki's backing-field + UndoMap pattern but uses the cleaner callback-based UndoMap from
 * proxy-collections rather than class inheritance.
 *
 * After {@link copyState} overwrites `state[key]` during rollback, the existing UndoMap instance
 * automatically reads from the updated state slot (its readState closure reads live). No hydration
 * step is needed.
 */
export function stateRefMap<K, V extends GameObjectBase>() {
    return function <This extends GameObjectBase>(
        _target: AnyAccessorTarget,
        context: AnyAccessorContext
    ): AnyAccessorResult {
        const key = String(context.name);
        if (context.metadata) {
            recordField(context.metadata, { kind: 'refMap', propertyKey: key });
        }

        function makeUndoMap(holder: StateHolder): UndoMap<K, V> {
            return new UndoMap<K, V>(
                () => (holder.state[key] as Map<K, string> | undefined) ?? new Map(),
                (next) => {
                    holder.state[key] = next;
                },
                (id) => holder.game.gameObjectManager.get(id as GameObjectId) as V
            );
        }

        return {
            get(this: This): UndoMap<K, V> {
                return _target.get.call(this) as UndoMap<K, V>;
            },
            set(this: This, value: UndoMap<K, V>): void {
                const holder = asStateHolder(this);
                const inner = new Map<K, string>();
                if (value) {
                    for (const [k, v] of value) {
                        inner.set(k, v.uuid);
                    }
                }
                holder.state[key] = inner;
                _target.set.call(this, makeUndoMap(holder));
            },
            init(this: This, value: Map<K, V> | undefined): UndoMap<K, V> {
                const holder = asStateHolder(this);
                const inner = new Map<K, string>();
                if (value) {
                    for (const [k, v] of value) {
                        inner.set(k, v.uuid);
                    }
                }
                holder.state[key] = inner;
                return makeUndoMap(holder);
            },
        };
    };
}

/**
 * @stateRefSet<V extends GameObjectBase>() — Set of GO refs backed by an {@link UndoSet}.
 *
 * Like {@link stateRefMap}, mutations (`.add`, `.delete`, `.clear`) write through to `state[key]`
 * immediately. After {@link copyState} the existing UndoSet instance automatically reflects the
 * rolled-back state because its readState closure reads live from `state[key]`.
 */
export function stateRefSet<V extends GameObjectBase>() {
    return function <This extends GameObjectBase>(
        _target: AnyAccessorTarget,
        context: AnyAccessorContext
    ): AnyAccessorResult {
        const key = String(context.name);
        if (context.metadata) {
            recordField(context.metadata, { kind: 'refSet', propertyKey: key });
        }

        function makeUndoSet(holder: StateHolder): UndoSet<V> {
            return new UndoSet<V>(
                () => (holder.state[key] as Set<string> | undefined) ?? new Set(),
                (next) => {
                    holder.state[key] = next;
                },
                (id) => holder.game.gameObjectManager.get(id as GameObjectId) as V
            );
        }

        return {
            get(this: This): UndoSet<V> {
                return _target.get.call(this) as UndoSet<V>;
            },
            set(this: This, value: UndoSet<V>): void {
                const holder = asStateHolder(this);
                const inner = new Set<string>();
                if (value) {
                    for (const v of value) {
                        inner.add(v.uuid);
                    }
                }
                holder.state[key] = inner;
                _target.set.call(this, makeUndoSet(holder));
            },
            init(this: This, value: Set<V> | undefined): UndoSet<V> {
                const holder = asStateHolder(this);
                const inner = new Set<string>();
                if (value) {
                    for (const v of value) {
                        inner.add(v.uuid);
                    }
                }
                holder.state[key] = inner;
                return makeUndoSet(holder);
            },
        };
    };
}

/**
 * @stateRefRecord<V extends GameObjectBase>() — Record<string, V> of GO refs.
 *
 * Unlike {@link stateRefMap}/{@link stateRefSet}, this reconstructs the record on every get and does
 * NOT track in-place mutations (e.g. `record[k] = v` won't update state). Prefer {@link stateRefMap}
 * when in-place mutation support is needed. Matches forceteki's UndoSafeRecord proxy approach in
 * intent but not implementation — a proxy-based variant can be added if required.
 */
export function stateRefRecord<V extends GameObjectBase>() {
    return function <This extends GameObjectBase>(
        _target: ClassAccessorDecoratorTarget<This, Record<string, V>>,
        context: ClassAccessorDecoratorContext<This, Record<string, V>>
    ): ClassAccessorDecoratorResult<This, Record<string, V>> {
        const key = String(context.name);
        if (context.metadata) {
            recordField(context.metadata, { kind: 'refRecord', propertyKey: key });
        }
        return {
            get(): Record<string, V> {
                const inner = (asStateHolder(this).state[key] as Record<string, GameObjectId> | undefined) ?? {};
                const mgr = asStateHolder(this).game.gameObjectManager;
                const out: Record<string, V> = {};
                for (const k in inner) {
                    const v = mgr.get(inner[k]) as V | null;
                    if (v) {
                        out[k] = v;
                    }
                }
                return out;
            },
            set(value: Record<string, V>): void {
                const inner: Record<string, GameObjectId> = {};
                if (value) {
                    for (const k in value) {
                        inner[k] = value[k].getObjectId();
                    }
                }
                asStateHolder(this).state[key] = inner;
            },
            init(value: Record<string, V> | undefined): Record<string, V> {
                const inner: Record<string, GameObjectId> = {};
                if (value) {
                    for (const k in value) {
                        inner[k] = value[k].getObjectId();
                    }
                }
                asStateHolder(this).state[key] = inner;
                return value ?? {};
            },
        };
    };
}

// Re-export proxy collections for convenience.
export { UndoArray, UndoMap, UndoSet };
