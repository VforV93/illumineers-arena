import * as Helpers from './Helpers';

// convert a set of strings to map to an enum type, throw if any of them is not a legal value
export function checkConvertToEnum<T>(values: string | string[], enumObj: T): T[keyof T][] {
    const result: T[keyof T][] = [];

    const enumValues = Object.values(enumObj);
    for (const value of Helpers.asArray(values)) {
        const matchingValue = enumValues.find((enumValue) => enumValue.toLowerCase() === value.toLowerCase());
        if (matchingValue) {
            result.push(matchingValue as T[keyof T]);
        } else {
            throw new Error(`Invalid value for enum: ${value}`);
        }
    }

    return result;
}