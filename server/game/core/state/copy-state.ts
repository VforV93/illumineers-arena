import type { GameObjectBase, GameObjectId } from '../GameObjectBase';
import { getStateFieldsForClass } from './state-decorators';

/**
 * Walks the prototype chain of `instance.constructor` and, for each class with state-field metadata,
 * copies the named field from `newState` into `instance.state` according to the field kind.
 *
 * Refs are stored in state as branded GameObjectId strings. The decorator getters resolve them
 * on read via `instance.game.gameObjectManager.get(id)`. Therefore copyState only has to write
 * the right shape into `instance.state`.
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
                    target[meta.propertyKey] = (src as GameObjectId | null | undefined) ?? null;
                    break;
                case 'refArray':
                    // Preserve null sentinel — null means "not registered", [] means "registered but empty".
                    target[meta.propertyKey] = src === null ? null : (Array.isArray(src) ? src.slice() : []);
                    break;
                case 'refMap':
                    // Preserve null sentinel — mirrors forceteki's createIdMap(null) → null behaviour.
                    target[meta.propertyKey] = src === null ? null : (src instanceof Map ? new Map(src as Map<unknown, GameObjectId>) : new Map());
                    break;
                case 'refSet':
                    // Preserve null sentinel — mirrors forceteki's createIdSet(null) → null behaviour.
                    target[meta.propertyKey] = src === null ? null : (src instanceof Set ? new Set(src as Set<GameObjectId>) : new Set());
                    break;
                case 'refRecord': {
                    if (src === null) {
                        target[meta.propertyKey] = null;
                    } else {
                        const out: Record<string, GameObjectId> = {};
                        if (src && typeof src === 'object') {
                            const r = src as Record<string, GameObjectId>;
                            for (const k in r) {
                                out[k] = r[k];
                            }
                        }
                        target[meta.propertyKey] = out;
                    }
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
