
describe('Helpers', function() {
    // isDevelopment
    integration(function (contextRef) {
        it('should return true when ENVIRONMENT is development', () => {
            const { internalClasses } = contextRef;

            process.env.ENVIRONMENT = 'development';
            expect(internalClasses.Helpers.isDevelopment()).toBe(true);
        });

        it('should return false when ENVIRONMENT is not development', () => {
            const { internalClasses } = contextRef;

            process.env.ENVIRONMENT = 'production';
            expect(internalClasses.Helpers.isDevelopment()).toBe(false);
        });

        it('should return false when ENVIRONMENT is undefined', () => {
            const { internalClasses } = contextRef;

            delete process.env.ENVIRONMENT;
            expect(internalClasses.Helpers.isDevelopment()).toBe(false);
        });

        it('should return false when ENVIRONMENT is empty string', () => {
            const { internalClasses } = contextRef;

            process.env.ENVIRONMENT = '';
            expect(internalClasses.Helpers.isDevelopment()).toBe(false);
        });
    });

    // asArray
    integration(function (contextRef) {
        it('should return empty array for null', () => {
            const { internalClasses } = contextRef;

            expect(internalClasses.Helpers.asArray(null)).toEqual([]);
        });

        it('should return empty array for undefined', () => {
            const { internalClasses } = contextRef;

            expect(internalClasses.Helpers.asArray(undefined)).toEqual([]);
        });

        it('should return array with single element for non-array value', () => {
            const { internalClasses } = contextRef;

            expect(internalClasses.Helpers.asArray('test')).toEqual(['test']);
            expect(internalClasses.Helpers.asArray(42)).toEqual([42]);
            expect(internalClasses.Helpers.asArray({ key: 'value' })).toEqual([{ key: 'value' }]);
        });

        it('should return the same array for array input', () => {
            const { internalClasses } = contextRef;

            const input = [1, 2, 3];
            const result = internalClasses.Helpers.asArray(input);
            expect(result).toEqual([1, 2, 3]);
            expect(result).toBe(input); // Should return the same reference
        });

        it('should handle empty array', () => {
            const { internalClasses } = contextRef;

            const input = [];
            const result = internalClasses.Helpers.asArray(input);
            expect(result).toEqual([]);
            expect(result).toBe(input);
        });

        it('should handle nested arrays', () => {
            const { internalClasses } = contextRef;

            const input = [[1, 2], [3, 4]];
            const result = internalClasses.Helpers.asArray(input);
            expect(result).toEqual([[1, 2], [3, 4]]);
            expect(result).toBe(input);
        });

        it('should handle mixed types in array', () => {
            const { internalClasses } = contextRef;

            const input = [1, 'test', { key: 'value' }, null];
            const result = internalClasses.Helpers.asArray(input);
            expect(result).toEqual([1, 'test', { key: 'value' }, null]);
            expect(result).toBe(input);
        });
    });

    // getSingleOrThrow
    integration(function (contextRef) {
        it('should return single value for non-array input', () => {
            const { internalClasses } = contextRef;

            expect(internalClasses.Helpers.getSingleOrThrow('test')).toBe('test');
            expect(internalClasses.Helpers.getSingleOrThrow(42)).toBe(42);
            expect(internalClasses.Helpers.getSingleOrThrow({ key: 'value' })).toEqual({ key: 'value' });
        });

        it('should return first element for array with single element', () => {
            const { internalClasses } = contextRef;

            expect(internalClasses.Helpers.getSingleOrThrow(['test'])).toBe('test');
            expect(internalClasses.Helpers.getSingleOrThrow([42])).toBe(42);
            expect(internalClasses.Helpers.getSingleOrThrow([{ key: 'value' }])).toEqual({ key: 'value' });
        });

        it('should throw error for null input', () => {
            const { internalClasses } = contextRef;

            expect(() => internalClasses.Helpers.getSingleOrThrow(null)).toThrow();
        });

        it('should throw error for undefined input', () => {
            const { internalClasses } = contextRef;

            expect(() => internalClasses.Helpers.getSingleOrThrow(undefined)).toThrow();
        });

        it('should throw error for empty array', () => {
            const { internalClasses } = contextRef;

            expect(() => internalClasses.Helpers.getSingleOrThrow([])).toThrow();
        });

        it('should throw error for array with multiple elements', () => {
            const { internalClasses } = contextRef;

            expect(() => internalClasses.Helpers.getSingleOrThrow([1, 2, 3])).toThrow();

            expect(() => internalClasses.Helpers.getSingleOrThrow(['a', 'b'])).toThrow();
        });

        it('should throw error for array with null elements', () => {
            const { internalClasses } = contextRef;

            expect(internalClasses.Helpers.getSingleOrThrow([null])).toBe(null);
        });

        it('should throw error for array with undefined elements', () => {
            const { internalClasses } = contextRef;

            expect(internalClasses.Helpers.getSingleOrThrow([undefined])).toBe(undefined);
        });

        it('should handle zero as valid single value', () => {
            const { internalClasses } = contextRef;

            expect(internalClasses.Helpers.getSingleOrThrow(0)).toBe(0);
            expect(internalClasses.Helpers.getSingleOrThrow([0])).toBe(0);
        });

        it('should handle false as valid single value', () => {
            const { internalClasses } = contextRef;

            expect(internalClasses.Helpers.getSingleOrThrow(false)).toBe(false);
            expect(internalClasses.Helpers.getSingleOrThrow([false])).toBe(false);
        });

        it('should handle empty string as valid single value', () => {
            const { internalClasses } = contextRef;

            expect(internalClasses.Helpers.getSingleOrThrow('')).toBe('');
            expect(internalClasses.Helpers.getSingleOrThrow([''])).toBe('');
        });

        it('should handle empty object as valid single value', () => {
            const { internalClasses } = contextRef;

            const emptyObj = {};
            expect(internalClasses.Helpers.getSingleOrThrow(emptyObj)).toBe(emptyObj);
            expect(internalClasses.Helpers.getSingleOrThrow([emptyObj])).toBe(emptyObj);
        });
    });
});