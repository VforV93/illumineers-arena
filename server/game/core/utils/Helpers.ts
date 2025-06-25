
export const isDevelopment = () => process.env.ENVIRONMENT === 'development';

export function asArray<T>(val: T | T[]): T[] {
    if (val == null) {
        return [];
    }

    return Array.isArray(val) ? val : [val];
}