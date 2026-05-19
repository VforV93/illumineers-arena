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
 * Storage: identical to @stateRef — state holds a GameObjectRef. The decorator's set() and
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
                // Accept null/undefined so the constructor can defer assignment.
                // The get() runtime assertion enforces the invariant.
                asStateHolder(this).state[key] = value == null ? null : idOf(value);
                return value;
            },
        };
    };
}

/**
 * @stateRefArray<T extends GameObjectBase>() — array of GO refs. Returns a fresh resolved array on get.
 * MVP: readonly view (no UndoArray wiring yet — adopt classes drive that in Phase B as needed).
 */
export function stateRefArray<T extends GameObjectBase>() {
    return function <This extends GameObjectBase>(
        _target: ClassAccessorDecoratorTarget<This, T[]>,
        context: ClassAccessorDecoratorContext<This, T[]>
    ): ClassAccessorDecoratorResult<This, T[]> {
        const key = String(context.name);
        if (context.metadata) {
            recordField(context.metadata, { kind: 'refArray', propertyKey: key });
        }
        return {
            get(): T[] {
                const ids = (asStateHolder(this).state[key] as GameObjectId[] | undefined) ?? [];
                const mgr = asStateHolder(this).game.gameObjectManager;
                return ids.map((id) => mgr.get(id)).filter((x): x is T => !!x);
            },
            set(value: T[]): void {
                asStateHolder(this).state[key] = (value ?? []).map((g) => g.getObjectId());
            },
            init(value: T[] | undefined): T[] {
                const arr = value ?? [];
                asStateHolder(this).state[key] = arr.map((g) => g.getObjectId());
                return arr;
            },
        };
    };
}

/**
 * @stateRefMap<K, V extends GameObjectBase>() — Map of GO refs.
 * MVP: returns a freshly-constructed Map<K, V> on get.
 */
export function stateRefMap<K, V extends GameObjectBase>() {
    return function <This extends GameObjectBase>(
        _target: ClassAccessorDecoratorTarget<This, Map<K, V>>,
        context: ClassAccessorDecoratorContext<This, Map<K, V>>
    ): ClassAccessorDecoratorResult<This, Map<K, V>> {
        const key = String(context.name);
        if (context.metadata) {
            recordField(context.metadata, { kind: 'refMap', propertyKey: key });
        }
        return {
            get(): Map<K, V> {
                const inner = (asStateHolder(this).state[key] as Map<K, GameObjectId> | undefined) ?? new Map();
                const mgr = asStateHolder(this).game.gameObjectManager;
                const out = new Map<K, V>();
                for (const [k, id] of inner) {
                    const v = mgr.get(id) as V | null;
                    if (v) {
                        out.set(k, v);
                    }
                }
                return out;
            },
            set(value: Map<K, V>): void {
                const inner = new Map<K, GameObjectId>();
                if (value) {
                    for (const [k, v] of value) {
                        inner.set(k, v.getObjectId());
                    }
                }
                asStateHolder(this).state[key] = inner;
            },
            init(value: Map<K, V> | undefined): Map<K, V> {
                const inner = new Map<K, GameObjectId>();
                if (value) {
                    for (const [k, v] of value) {
                        inner.set(k, v.getObjectId());
                    }
                }
                asStateHolder(this).state[key] = inner;
                return value ?? new Map();
            },
        };
    };
}

/**
 * @stateRefSet<V extends GameObjectBase>() — Set of GO refs.
 */
export function stateRefSet<V extends GameObjectBase>() {
    return function <This extends GameObjectBase>(
        _target: ClassAccessorDecoratorTarget<This, Set<V>>,
        context: ClassAccessorDecoratorContext<This, Set<V>>
    ): ClassAccessorDecoratorResult<This, Set<V>> {
        const key = String(context.name);
        if (context.metadata) {
            recordField(context.metadata, { kind: 'refSet', propertyKey: key });
        }
        return {
            get(): Set<V> {
                const inner = (asStateHolder(this).state[key] as Set<GameObjectId> | undefined) ?? new Set();
                const mgr = asStateHolder(this).game.gameObjectManager;
                const out = new Set<V>();
                for (const id of inner) {
                    const v = mgr.get(id) as V | null;
                    if (v) {
                        out.add(v);
                    }
                }
                return out;
            },
            set(value: Set<V>): void {
                const inner = new Set<GameObjectId>();
                if (value) {
                    for (const v of value) {
                        inner.add(v.getObjectId());
                    }
                }
                asStateHolder(this).state[key] = inner;
            },
            init(value: Set<V> | undefined): Set<V> {
                const inner = new Set<GameObjectId>();
                if (value) {
                    for (const v of value) {
                        inner.add(v.getObjectId());
                    }
                }
                asStateHolder(this).state[key] = inner;
                return value ?? new Set();
            },
        };
    };
}

/**
 * @stateRefRecord<V extends GameObjectBase>() — Record<string, V> of GO refs.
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
