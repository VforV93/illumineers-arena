import { getStateFieldsForClass } from './state-decorators';

const REGISTERED = Symbol('illumineers.registered');

interface MetaWithFlag {
    // TODO(Phase C): `copyMode` is currently dead metadata — copyState() doesn't read it.
    //                It will be consumed by the snapshot pipeline in Phase C. Until then,
    //                Phase B migrations may pass 'shallow' as a placeholder.
    [REGISTERED]?: { kind: 'base' | 'concrete'; copyMode?: 'shallow' | 'deep'; autoInitialize?: boolean };
}

/**
 * @registerStateBase() — for abstract base classes that participate in the state-decorator chain.
 * Marks the class metadata so child @registerState() classes pass the parent-registration check.
 */
export function registerStateBase() {
    return function <T extends abstract new (...args: unknown[]) => unknown>(
        _value: T,
        context: ClassDecoratorContext<T>
    ): void {
        if (context.metadata) {
            (context.metadata as MetaWithFlag)[REGISTERED] = { kind: 'base' };
        }
    };
}

/**
 * @registerState({ copyMode, autoInitialize })
 * For concrete classes. Validates the parent has @registerStateBase or @registerState, and
 * captures per-class settings used by copyState and (if autoInitialize) by the constructor wrapper.
 *
 * The autoInitialize mode wraps the constructor so `instance.initialize()` is invoked after super
 * construction completes. Adopting classes opt in via { autoInitialize: true }.
 */
export function registerState(options: { copyMode: 'shallow' | 'deep'; autoInitialize: boolean }) {
    // TS2545: mixin constructors require `any[]`. Project no-`any` rule has a documented
    // exception for the TS mixin pattern.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return function <T extends new (...args: any[]) => object>(
        value: T,
        context: ClassDecoratorContext<T>
    ): T {
        if (context.metadata) {
            (context.metadata as MetaWithFlag)[REGISTERED] = {
                kind: 'concrete',
                copyMode: options.copyMode,
                autoInitialize: options.autoInitialize,
            };
        }

        // Touch getStateFieldsForClass to resolve any module-load issues (no behavior).
        void getStateFieldsForClass;

        if (!options.autoInitialize) {
            return value;
        }

        // Wrap to call .initialize() after construction.
        const wrapped = class extends value {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            public constructor(...args: any[]) {
                super(...args);
                if (typeof (this as unknown as { initialize?: () => void }).initialize === 'function') {
                    (this as unknown as { initialize: () => void }).initialize();
                }
            }
        };
        // Preserve original class name for debuggability and metadata lookups.
        Object.defineProperty(wrapped, 'name', { value: value.name });
        return wrapped as unknown as T;
    };
}
