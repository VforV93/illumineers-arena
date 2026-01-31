/**
 * Simple in-memory cache with TTL (Time To Live) support
 */
export class InMemoryCache<T> {
    private cache = new Map<string, { value: T; expiresAt: number }>();
    private readonly defaultTtl: number; // in milliseconds

    public constructor(defaultTtl: number = 5 * 60 * 1000) { // Default 5 minutes
        this.defaultTtl = defaultTtl;
    }

    /**
     * Get a value from the cache
     * @param key Cache key
     * @returns The cached value or undefined if not found or expired
     */
    public get(key: string): T | undefined {
        const entry = this.cache.get(key);
        if (!entry) {
            return undefined;
        }

        // Check if expired
        if (Date.now() > entry.expiresAt) {
            this.cache.delete(key);
            return undefined;
        }

        return entry.value;
    }

    /**
     * Set a value in the cache with optional custom TTL
     * @param key Cache key
     * @param value Value to cache
     * @param ttl Optional TTL in milliseconds (uses default if not provided)
     */
    public set(key: string, value: T, ttl?: number): void {
        const expiresAt = Date.now() + (ttl ?? this.defaultTtl);
        this.cache.set(key, { value, expiresAt });
    }

    /**
     * Delete a value from the cache
     * @param key Cache key
     */
    public delete(key: string): void {
        this.cache.delete(key);
    }

    /**
     * Clear all entries from the cache
     */
    public clear(): void {
        this.cache.clear();
    }

    /**
     * Check if a key exists and is not expired
     * @param key Cache key
     * @returns True if key exists and is not expired
     */
    public has(key: string): boolean {
        const entry = this.cache.get(key);
        if (!entry) {
            return false;
        }

        if (Date.now() > entry.expiresAt) {
            this.cache.delete(key);
            return false;
        }

        return true;
    }

    /**
     * Clean up expired entries (useful for periodic cleanup)
     * @returns Number of entries removed
     */
    public cleanup(): number {
        const now = Date.now();
        let removed = 0;

        for (const [key, entry] of this.cache.entries()) {
            if (now > entry.expiresAt) {
                this.cache.delete(key);
                removed++;
            }
        }

        return removed;
    }

    /**
     * Get the number of entries in the cache (including expired ones)
     */
    public size(): number {
        return this.cache.size;
    }
}
