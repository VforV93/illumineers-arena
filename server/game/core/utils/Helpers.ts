import * as Contract from './Contract';

export type Derivable<T extends boolean | string | number | any[], C> = T | ((context: C) => T);
export function derive<T extends boolean | string | number | any[], C>(input: Derivable<T, C>, context: C): T {
    return typeof input === 'function' ? input(context) : input;
}

export const isDevelopment = () => process.env.ENVIRONMENT === 'development';

export function asArray<T>(val: T | T[]): T[] {
    if (val == null) {
        return [];
    }

    return Array.isArray(val) ? val : [val];
}

export function getSingleOrThrow<T>(val: T | T[]): T {
    Contract.assertNotNullLike(val);

    if (!Array.isArray(val)) {
        return val;
    }

    Contract.assertArraySize(val, 1);
    return val[0];
}

export function capitalize(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1);
}