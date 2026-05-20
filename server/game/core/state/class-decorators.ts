import { getStateFieldsForClass } from './state-decorators';

const REGISTERED = Symbol('illumineers.registered');

interface MetaWithFlag {
    // TODO(Phase C): `copyMode` is currently dead metadata — copyState() doesn't read it.
    //                It will be consumed by the snapshot pipeline in Phase C. Until then,
    //                Phase B migrations may pass 'shallow' as a placeholder.
    [REGISTERED]?: { kind: 'base' | 'concrete'; copyMode?: 'shallow' | 'deep'; autoInitialize?: boolean };
}

/**
 * Brands a constructor so the validator can detect autoInit classes at decoration time.
 * Mirrors forceteki's `registerStateAutoInitializeMarker` (GameObjectUtils.ts:14).
 *
 * Invariant A (cite FT:217-218): A @registerState(autoInitialize:true) class may NOT extend
 * another autoInit class — both must derive from a @registerStateBase abstract base instead.
 */
const REGISTER_AUTO_INIT_MARKER = Symbol('illumineers.registerState.autoInit');

/**
 * Module-level registry tracking every class that has received @registerState or @registerStateBase.
 * Maps className → parentClassName, mirroring forceteki's `stateClassesStr` (GameObjectUtils.ts:16).
 *
 * Invariant B (cite FT:237-241): When @registerState is applied to a class whose parent has a
 * non-empty name (i.e. is not an anonymous mixin), the parent MUST already be in this registry.
 * Anonymous parents (empty name) are intentionally skipped — some mixin shapes produce them.
 */
const stateClassRegistry: Record<string, string> = {};

/**
 * @registerStateBase() — for abstract base classes that participate in the state-decorator chain.
 * Marks the class metadata so child @registerState() classes pass the parent-registration check.
 * Also registers the class in the module-level registry so @registerState on concrete children
 * can verify the parent was declared (Invariant B).
 */
export function registerStateBase() {
    return function <T extends abstract new (...args: unknown[]) => unknown>(
        value: T,
        context: ClassDecoratorContext<T>
    ): void {
        if (context.metadata) {
            (context.metadata as MetaWithFlag)[REGISTERED] = { kind: 'base' };
        }
        // Register base class so concrete children satisfy Invariant B.
        const parentClass = Object.getPrototypeOf(value) as { name?: string } | null;
        stateClassRegistry[(value as unknown as { name: string }).name] =
            parentClass?.name ?? '';
    };
}

/**
 * @registerState({ copyMode, autoInitialize })
 * For concrete classes. Validates the parent has @registerStateBase or @registerState, and
 * captures per-class settings used by copyState and (if autoInitialize) by the constructor wrapper.
 *
 * The autoInitialize mode wraps the constructor so `instance.initialize()` is invoked after super
 * construction completes. Adopting classes opt in via { autoInitialize: true }.
 *
 * Two invariants are enforced (mirroring forceteki GameObjectUtils.ts:217-241):
 *   A. An autoInit class cannot extend another autoInit class — split into base + concrete.
 *   B. The parent class must have been registered via @registerState or @registerStateBase
 *      (skip check when parentClass.name is falsy — anonymous mixin classes).
 */
export function registerState(options: { copyMode: 'shallow' | 'deep'; autoInitialize: boolean }) {
    // TS2545: mixin constructors require `any[]`. Project no-`any` rule has a documented
    // exception for the TS mixin pattern.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return function <T extends new (...args: any[]) => object>(
        value: T,
        context: ClassDecoratorContext<T>
    ): T {
        const parentClass = Object.getPrototypeOf(value) as (T & { [key: symbol]: unknown; name?: string }) | null;

        // Invariant A: autoInit class must NOT extend another autoInit class.
        // Cite: forceteki GameObjectUtils.ts:217-218.
        if (options.autoInitialize && parentClass?.[REGISTER_AUTO_INIT_MARKER] === true) {
            throw new Error(
                `class "${(value as unknown as { name: string }).name}" cannot extend @registerState class "${parentClass.name ?? ''}". ` +
                'If a class needs to be both, split the class into a abstract base class and a concrete version ' +
                '(see ExploitCostAdjusterBase and ExploitCostAdjuster).'
            );
        }

        // Invariant B: parent must be in the registry (skip anonymous mixin parents).
        // Cite: forceteki GameObjectUtils.ts:237-241.
        const parentName = parentClass?.name ?? '';
        stateClassRegistry[(value as unknown as { name: string }).name] = parentName;
        if (parentName && parentClass !== (Object as unknown as T) && stateClassRegistry[parentName] == null) {
            throw new Error(`class "${parentName}" is missing @registerStateBase`);
        }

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

        // Brand the original class with the autoInit marker (Invariant A enforcement on children).
        // Cite: forceteki GameObjectUtils.ts:255-260.
        Object.defineProperty(value, REGISTER_AUTO_INIT_MARKER, {
            value: true,
            writable: false,
            enumerable: false,
            configurable: false,
        });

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

        // Brand the wrapper too — runtime checks walk the constructor chain.
        // Cite: forceteki GameObjectUtils.ts:281-286.
        Object.defineProperty(wrapped, REGISTER_AUTO_INIT_MARKER, {
            value: true,
            writable: false,
            enumerable: false,
            configurable: false,
        });

        return wrapped as unknown as T;
    };
}
