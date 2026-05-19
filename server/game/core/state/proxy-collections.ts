/**
 * Proxy collection wrappers used by the state-ref decorators (@stateRefArray, @stateRefMap, @stateRefSet).
 *
 * Each class wraps a "live" collection of resolved game-object instances and mirrors every mutating
 * operation onto a parallel "state" collection of opaque ids supplied by the decorator.
 *
 * The decorators (in state-decorators.ts) wire these together. These classes do not import from
 * GameObjectBase or anywhere else — they're pure data plumbing.
 */

/** Minimal contract every wrapped value must satisfy: it has an opaque string id. */
export interface IHasOpaqueId {
    readonly uuid: string;
}

/**
 * UndoArray<T>
 *
 * Wraps an Array<T> of resolved game objects, mirroring all mutating operations into a parallel
 * Array<string> of ids in state. The state array is read/written via the supplied getter/setter.
 */
export class UndoArray<T extends IHasOpaqueId> {
    public constructor(
        private readonly readState: () => string[],
        private readonly writeState: (next: string[]) => void,
        private readonly resolve: (id: string) => T
    ) {}

    /** Resolve every id to its live game object. */
    public toArray(): T[] {
        return this.readState().map((id) => this.resolve(id));
    }

    public get length(): number {
        return this.readState().length;
    }

    public at(index: number): T | undefined {
        const id = this.readState().at(index);
        return id === undefined ? undefined : this.resolve(id);
    }

    public push(...items: T[]): number {
        const next = this.readState().slice();
        for (const item of items) {
            next.push(item.uuid);
        }
        this.writeState(next);
        return next.length;
    }

    public pop(): T | undefined {
        const next = this.readState().slice();
        const id = next.pop();
        this.writeState(next);
        return id === undefined ? undefined : this.resolve(id);
    }

    public unshift(...items: T[]): number {
        const next = this.readState().slice();
        for (let i = items.length - 1; i >= 0; i--) {
            next.unshift(items[i].uuid);
        }
        this.writeState(next);
        return next.length;
    }

    public shift(): T | undefined {
        const next = this.readState().slice();
        const id = next.shift();
        this.writeState(next);
        return id === undefined ? undefined : this.resolve(id);
    }

    public splice(start: number, deleteCount?: number, ...items: T[]): T[] {
        const next = this.readState().slice();
        const insertedIds = items.map((i) => i.uuid);
        const removed = next.splice(start, deleteCount ?? 0, ...insertedIds);
        this.writeState(next);
        return removed.map((id) => this.resolve(id));
    }

    public reverse(): this {
        const next = this.readState().slice()
            .reverse();
        this.writeState(next);
        return this;
    }

    public indexOf(item: T): number {
        return this.readState().indexOf(item.uuid);
    }

    public includes(item: T): boolean {
        return this.readState().includes(item.uuid);
    }

    public [Symbol.iterator](): IterableIterator<T> {
        const ids = this.readState().slice();
        const resolve = this.resolve;
        let i = 0;
        return {
            next(): IteratorResult<T> {
                if (i >= ids.length) {
                    return { value: undefined as unknown as T, done: true };
                }
                return { value: resolve(ids[i++]), done: false };
            },
            [Symbol.iterator](): IterableIterator<T> {
                return this;
            },
        };
    }
}

/**
 * UndoMap<K, V>
 *
 * Wraps a logical Map<K, V> with V being a game object. The state-side parallel is Map<K, string>
 * (id-only). Keys are passed through unchanged.
 */
export class UndoMap<K, V extends IHasOpaqueId> {
    public constructor(
        private readonly readState: () => Map<K, string>,
        private readonly writeState: (next: Map<K, string>) => void,
        private readonly resolve: (id: string) => V
    ) {}

    public get size(): number {
        return this.readState().size;
    }

    public has(key: K): boolean {
        return this.readState().has(key);
    }

    public get(key: K): V | undefined {
        const id = this.readState().get(key);
        return id === undefined ? undefined : this.resolve(id);
    }

    public set(key: K, value: V): this {
        const next = new Map(this.readState());
        next.set(key, value.uuid);
        this.writeState(next);
        return this;
    }

    public delete(key: K): boolean {
        const next = new Map(this.readState());
        const had = next.delete(key);
        this.writeState(next);
        return had;
    }

    public clear(): void {
        this.writeState(new Map());
    }

    public *keys(): IterableIterator<K> {
        for (const k of this.readState().keys()) {
            yield k;
        }
    }

    public *values(): IterableIterator<V> {
        for (const id of this.readState().values()) {
            yield this.resolve(id);
        }
    }

    public *entries(): IterableIterator<[K, V]> {
        for (const [k, id] of this.readState().entries()) {
            yield [k, this.resolve(id)];
        }
    }

    public [Symbol.iterator](): IterableIterator<[K, V]> {
        return this.entries();
    }
}

/**
 * UndoSet<V>
 *
 * Wraps a logical Set<V> with V being a game object. The state-side parallel is Set<string>.
 */
export class UndoSet<V extends IHasOpaqueId> {
    public constructor(
        private readonly readState: () => Set<string>,
        private readonly writeState: (next: Set<string>) => void,
        private readonly resolve: (id: string) => V
    ) {}

    public get size(): number {
        return this.readState().size;
    }

    public has(value: V): boolean {
        return this.readState().has(value.uuid);
    }

    public add(value: V): this {
        const next = new Set(this.readState());
        next.add(value.uuid);
        this.writeState(next);
        return this;
    }

    public delete(value: V): boolean {
        const next = new Set(this.readState());
        const had = next.delete(value.uuid);
        this.writeState(next);
        return had;
    }

    public clear(): void {
        this.writeState(new Set());
    }

    public *values(): IterableIterator<V> {
        for (const id of this.readState().values()) {
            yield this.resolve(id);
        }
    }

    public [Symbol.iterator](): IterableIterator<V> {
        return this.values();
    }
}
