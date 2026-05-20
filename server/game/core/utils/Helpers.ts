import type { IRandomness } from '../Randomness';
import * as Contract from './Contract';
import type { CardTypeFilter } from '../Constants';
import { CardType, ZoneName } from '../Constants';
import * as EnumHelpers from './EnumHelpers';
import type Game from '../Game';
import type { ISerializationError } from '../../Interfaces';

/* Randomize array in-place using Durstenfeld shuffle algorithm */
export function shuffleArray<T>(array: T[], randomGenerator: IRandomness): void {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(randomGenerator.next() * (i + 1));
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

export function getRandomArrayElements(array: any[], nValues: number, randomGenerator: IRandomness) {
    Contract.assertTrue(nValues <= array.length, `Attempting to retrieve ${nValues} random elements from an array of length ${array.length}`);

    const chosenItems = [];
    for (let i = 0; i < nValues; i++) {
        const index = Math.floor(randomGenerator.next() * array.length);
        const choice = array.splice(index, 1)[0];

        chosenItems.push(choice);
    }

    return chosenItems;
}

export function capitalize(value: string): string {
    return value.charAt(0).toUpperCase() + value.slice(1);
}

// TODO: remove this
/** @deprecated Use `shuffleArray` instead */
export function shuffle<T>(array: T[], randomGenerator: IRandomness): T[] {
    const shuffleArray = [...array];
    for (let i = shuffleArray.length - 1; i > 0; i--) {
        const j = Math.floor(randomGenerator.next() * (i + 1));
        [shuffleArray[i], shuffleArray[j]] = [shuffleArray[j], shuffleArray[i]];
    }
    return shuffleArray;
}


export function defaultLegalZonesForCardTypeFilter(cardTypeFilter: CardTypeFilter) {
    const cardTypes = EnumHelpers.getCardTypesForFilter(cardTypeFilter);

    const zones = new Set<ZoneName>();

    cardTypes.forEach((cardType) => {
        const legalZones = defaultLegalZonesForCardType(cardType);
        legalZones.forEach((zone) => zones.add(zone));
    });

    return Array.from(zones);
}

export function defaultLegalZonesForCardType(cardType: CardType) {
    const drawCardZones = [
        ZoneName.Hand,
        ZoneName.Deck,
        ZoneName.Discard,
        ZoneName.Inkwell,
        ZoneName.Character,
        ZoneName.Location,
        ZoneName.Item,
    ];

    switch (cardType) {
        case CardType.Character:
        case CardType.Item:
        case CardType.Location:
        case CardType.Action:
        case CardType.Song:
            return drawCardZones;
        default:
            Contract.fail(`Unknown card type: ${cardType}`);
            return null;
    }
}

/**
 * Splits an array into two based on a condition applied to each element.
 */
export function splitArray<T>(ara: T[], condition: (item: T) => boolean) {
    const results = {
        trueAra: [] as T[],
        falseAra: [] as T[]
    };

    for (const item of ara) {
        if (condition(item)) {
            results.trueAra.push(item);
        } else {
            results.falseAra.push(item);
        }
    }

    return results;
}

export function hasSomeMatch(text: string, regex: RegExp) {
    const matchIter = text.matchAll(regex);
    const match = matchIter.next();
    return !match.done;
}

function mergeProperty<TPropertySet extends Partial<Record<TPropName, TMergeProperty>>, TMergeProperty, TPropName extends string>(
    propertySet: TPropertySet,
    newPropName: TPropName,
    newPropValue: TMergeProperty,
    mergeFn: (oldValue: TMergeProperty, newValue: TMergeProperty) => TMergeProperty
): TPropertySet {
    if (propertySet == null) {
        return Object.assign({}, { [newPropName]: newPropValue }) as TPropertySet;
    }

    if (newPropValue == null) {
        return propertySet;
    }

    if (!propertySet.hasOwnProperty(newPropName) || propertySet[newPropName] == null) {
        return { ...propertySet, [newPropName]: newPropValue };
    }

    const oldPropValue = propertySet[newPropName] as TMergeProperty;
    return { ...propertySet, [newPropName]: mergeFn(oldPropValue, newPropValue) };
}

export function mergeNumericProperty<TPropertySet extends Partial<Record<TPropName, number>>, TPropName extends string>(
    propertySet: TPropertySet,
    newPropName: TPropName,
    newPropValue: number
): TPropertySet {
    return mergeProperty(propertySet, newPropName, newPropValue, (oldValue, newValue) => oldValue + newValue);
}

export function mergeArrayProperty<TPropertySet extends Partial<Record<TPropName, any[]>>, TPropName extends string>(
    propertySet: TPropertySet,
    newPropName: TPropName,
    newPropValue: any[]
): TPropertySet {
    return mergeProperty(propertySet, newPropName, newPropValue, (oldValue, newValue) => oldValue.concat(newValue));
}

export type DistributiveOmit<T, K extends keyof T> = T extends any ? Omit<T, K> : never;

export function equalArrays<T>(first: T[], second: T[]): boolean {
    if (first === second) {
        return true;
    }

    if (first.length !== second.length) {
        return false;
    }

    for (let i = 0; i < first.length; i++) {
        if (first[i] !== second[i]) {
            return false;
        }
    }

    return true;
}

export function upperCaseFirstLetter(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

export function randomItem<T>(array: T[], randomGenerator: IRandomness): undefined | T {
    const j = Math.floor(randomGenerator.next() * array.length);
    return array[j];
}

/**
 * Recurses through an object's properties and removes any properties that are null or undefined.
 * This is an _in-place_ operation, meaning it modifies the original object.
 */
export function deleteEmptyPropertiesRecursiveInPlace(obj) {
    deleteEmptyPropertiesRecursiveInPlaceInternal(obj, []);
}

function deleteEmptyPropertiesRecursiveInPlaceInternal(obj, visited) {
    if (obj == null || visited.includes(obj)) {
        return;
    }

    visited.push(obj);

    const keysToDelete = [];
    for (const key in obj) {
        if (obj[key] == null) {
            keysToDelete.push(key);
        } else if (obj[key] instanceof Object) {
            deleteEmptyPropertiesRecursiveInPlaceInternal(obj[key], visited);
        }
    }

    for (const key of keysToDelete) {
        // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
        delete obj[key];
    }
}

/**
 * Recurses through an object's properties and converts null values to undefined.
 * This is an _in-place_ operation, meaning it modifies the original object.
 * This is useful for JSON serialization where we want to strip null values from the payload.
 */
export function convertNullToUndefinedRecursiveInPlace(obj) {
    convertNullToUndefinedRecursiveInPlaceInternal(obj, []);
}

function convertNullToUndefinedRecursiveInPlaceInternal(obj, visited) {
    if (obj == null || visited.includes(obj)) {
        return;
    }

    visited.push(obj);

    for (const key in obj) {
        if (obj[key] === null) {
            obj[key] = undefined;
        } else if (obj[key] instanceof Object) {
            convertNullToUndefinedRecursiveInPlaceInternal(obj[key], visited);
        }
    }
}

export function safeSerialize<T>(game: Game, serialize: () => T, entityName?: string): T | ISerializationError {
    try {
        return serialize();
    } catch (e) {
        if (game.serializationFailure) {
            return { [entityName ?? 'error']: `${(e as Error).message}\n${(e as Error).stack}` };
        }

        game.reportSerializationFailure(e);
    }
}

/** Transform the values of a Map, based on the provided `transform` function */
export function mapValues<TKey, TValue, TResult>(
    inputMap: Map<TKey, TValue>,
    transform: (value: TValue) => TResult
): Map<TKey, TResult> {
    const resultMap = new Map<TKey, TResult>();

    inputMap.forEach((value, key) => {
        resultMap.set(key, transform(value));
    });

    return resultMap;
}

/** Reduces the values of a set into an accumulating value, based on the provided `accumulator` function */
export function reduceSet<TValue, TResult>(
    inputSet: Set<TValue>,
    initialValue: TResult,
    accumulator: (accumulated: TResult, value: TValue) => TResult
): TResult {
    let result = initialValue;

    inputSet.forEach((value) => {
        result = accumulator(result, value);
    });

    return result;
}

export function setUnion<T>(setA: Set<T>, setB: Set<T>): Set<T> {
    const union = new Set<T>(setA);
    for (const item of setB) {
        union.add(item);
    }
    return union;
}