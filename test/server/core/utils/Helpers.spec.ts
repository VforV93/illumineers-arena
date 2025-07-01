
describe('Helpers', function() {
    // isDevelopment
    integration(function (contextRef) {
        it('should return true when ENVIRONMENT is development', () => {
            const { context } = contextRef;

            process.env.ENVIRONMENT = 'development';
            expect(context.Helpers.isDevelopment()).toBe(true);
        });

        it('should return false when ENVIRONMENT is not development', () => {
            const { context } = contextRef;

            process.env.ENVIRONMENT = 'production';
            expect(context.Helpers.isDevelopment()).toBe(false);
        });

        it('should return false when ENVIRONMENT is undefined', () => {
            const { context } = contextRef;

            delete process.env.ENVIRONMENT;
            expect(context.Helpers.isDevelopment()).toBe(false);
        });

        it('should return false when ENVIRONMENT is empty string', () => {
            const { context } = contextRef;

            process.env.ENVIRONMENT = '';
            expect(context.Helpers.isDevelopment()).toBe(false);
        });
    });

    // asArray
    integration(function (contextRef) {
        it('should return empty array for null', () => {
            const { context } = contextRef;

            expect(context.Helpers.asArray(null)).toEqual([]);
        });

        it('should return empty array for undefined', () => {
            const { context } = contextRef;

            expect(context.Helpers.asArray(undefined)).toEqual([]);
        });

        it('should return array with single element for non-array value', () => {
            const { context } = contextRef;

            expect(context.Helpers.asArray('test')).toEqual(['test']);
            expect(context.Helpers.asArray(42)).toEqual([42]);
            expect(context.Helpers.asArray({ key: 'value' })).toEqual([{ key: 'value' }]);
        });

        it('should return the same array for array input', () => {
            const { context } = contextRef;

            const input = [1, 2, 3];
            const result = context.Helpers.asArray(input);
            expect(result).toEqual([1, 2, 3]);
            expect(result).toBe(input); // Should return the same reference
        });

        it('should handle empty array', () => {
            const { context } = contextRef;

            const input = [];
            const result = context.Helpers.asArray(input);
            expect(result).toEqual([]);
            expect(result).toBe(input);
        });

        it('should handle nested arrays', () => {
            const { context } = contextRef;

            const input = [[1, 2], [3, 4]];
            const result = context.Helpers.asArray(input);
            expect(result).toEqual([[1, 2], [3, 4]]);
            expect(result).toBe(input);
        });

        it('should handle mixed types in array', () => {
            const { context } = contextRef;

            const input = [1, 'test', { key: 'value' }, null];
            const result = context.Helpers.asArray(input);
            expect(result).toEqual([1, 'test', { key: 'value' }, null]);
            expect(result).toBe(input);
        });
    });

    // getSingleOrThrow
    integration(function (contextRef) {
        it('should return single value for non-array input', () => {
            const { context } = contextRef;

            expect(context.Helpers.getSingleOrThrow('test')).toBe('test');
            expect(context.Helpers.getSingleOrThrow(42)).toBe(42);
            expect(context.Helpers.getSingleOrThrow({ key: 'value' })).toEqual({ key: 'value' });
        });

        it('should return first element for array with single element', () => {
            const { context } = contextRef;

            expect(context.Helpers.getSingleOrThrow(['test'])).toBe('test');
            expect(context.Helpers.getSingleOrThrow([42])).toBe(42);
            expect(context.Helpers.getSingleOrThrow([{ key: 'value' }])).toEqual({ key: 'value' });
        });

        it('should throw error for null input', () => {
            const { context } = contextRef;

            expect(() => context.Helpers.getSingleOrThrow(null)).toThrow();
        });

        it('should throw error for undefined input', () => {
            const { context } = contextRef;

            expect(() => context.Helpers.getSingleOrThrow(undefined)).toThrow();
        });

        it('should throw error for empty array', () => {
            const { context } = contextRef;

            expect(() => context.Helpers.getSingleOrThrow([])).toThrow();
        });

        it('should throw error for array with multiple elements', () => {
            const { context } = contextRef;

            expect(() => context.Helpers.getSingleOrThrow([1, 2, 3])).toThrow();

            expect(() => context.Helpers.getSingleOrThrow(['a', 'b'])).toThrow();
        });

        it('should throw error for array with null elements', () => {
            const { context } = contextRef;

            expect(context.Helpers.getSingleOrThrow([null])).toBe(null);
        });

        it('should throw error for array with undefined elements', () => {
            const { context } = contextRef;

            expect(context.Helpers.getSingleOrThrow([undefined])).toBe(undefined);
        });

        it('should handle zero as valid single value', () => {
            const { context } = contextRef;

            expect(context.Helpers.getSingleOrThrow(0)).toBe(0);
            expect(context.Helpers.getSingleOrThrow([0])).toBe(0);
        });

        it('should handle false as valid single value', () => {
            const { context } = contextRef;

            expect(context.Helpers.getSingleOrThrow(false)).toBe(false);
            expect(context.Helpers.getSingleOrThrow([false])).toBe(false);
        });

        it('should handle empty string as valid single value', () => {
            const { context } = contextRef;

            expect(context.Helpers.getSingleOrThrow('')).toBe('');
            expect(context.Helpers.getSingleOrThrow([''])).toBe('');
        });

        it('should handle empty object as valid single value', () => {
            const { context } = contextRef;

            const emptyObj = {};
            expect(context.Helpers.getSingleOrThrow(emptyObj)).toBe(emptyObj);
            expect(context.Helpers.getSingleOrThrow([emptyObj])).toBe(emptyObj);
        });
    });
});