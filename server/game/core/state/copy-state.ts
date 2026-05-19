import type { GameObjectBase, GameObjectRef } from '../GameObjectBase';
import { getStateFieldsForClass } from './state-decorators';

/**
 * Walks the prototype chain of `instance.constructor` and, for each class with state-field metadata,
 * copies the named field from `newState` into `instance.state` according to the field kind.
 *
 * Refs are stored in state as GameObjectRef objects (not resolved). The decorator getters resolve
 * them on read via `instance.game.gameObjectManager.get(ref)`. Therefore copyState only has to
 * write the right shape into `instance.state`.
 */
export function copyState(instance: GameObjectBase, newState: Record<string, unknown>): void {
    const seen = new Set<string>();

    let cls: { [Symbol.metadata]?: object | null; prototype?: unknown } | null =
        instance.constructor as unknown as { [Symbol.metadata]?: object | null; prototype?: unknown };

    while (cls) {
        const fields = getStateFieldsForClass(cls);
        for (const meta of fields) {
            if (seen.has(meta.propertyKey)) {
                continue;
            }
            seen.add(meta.propertyKey);

            const src = newState[meta.propertyKey];
            const target = (instance as unknown as { state: Record<string, unknown> }).state;

            switch (meta.kind) {
                case 'primitive':
                    target[meta.propertyKey] = src;
                    break;
                case 'value':
                    target[meta.propertyKey] = src === undefined ? undefined : structuredClone(src);
                    break;
                case 'ref':
                    target[meta.propertyKey] = (src as GameObjectRef | null | undefined) ?? null;
                    break;
                case 'refArray':
                    target[meta.propertyKey] = Array.isArray(src) ? src.slice() : [];
                    break;
                case 'refMap':
                    target[meta.propertyKey] = src instanceof Map ? new Map(src as Map<unknown, GameObjectRef>) : new Map();
                    break;
                case 'refSet':
                    target[meta.propertyKey] = src instanceof Set ? new Set(src as Set<GameObjectRef>) : new Set();
                    break;
                case 'refRecord': {
                    const out: Record<string, GameObjectRef> = {};
                    if (src && typeof src === 'object') {
                        const r = src as Record<string, GameObjectRef>;
                        for (const k in r) {
                            out[k] = r[k];
                        }
                    }
                    target[meta.propertyKey] = out;
                    break;
                }
            }
        }

        const parentProto = Object.getPrototypeOf(cls.prototype ?? Object.prototype);
        cls =
            parentProto?.constructor && parentProto.constructor !== Object
                ? (parentProto.constructor as { [Symbol.metadata]?: object | null; prototype?: unknown })
                : null;
    }
}
