import type seedrandom from 'seedrandom';
import * as Contract from './Contract';

/* Randomize array in-place using Durstenfeld shuffle algorithm */
export function shuffleArray<T>(array: T[], randomGenerator: seedrandom): void {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(randomGenerator() * (i + 1));
        const temp = array[i];
        array[i] = array[j];
        array[j] = temp;
    }
}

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

// TODO: remove this
/** @deprecated Use `shuffleArray` instead */
export function shuffle<T>(array: T[], randomGenerator: seedrandom): T[] {
    const shuffleArray = [...array];
    for (let i = shuffleArray.length - 1; i > 0; i--) {
        const j = Math.floor(randomGenerator() * (i + 1));
        [shuffleArray[i], shuffleArray[j]] = [shuffleArray[j], shuffleArray[i]];
    }
    return shuffleArray;
}