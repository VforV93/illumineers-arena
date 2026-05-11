import type { DiceCustomization } from '../../services/MongoDBInterfaces';
import { Role } from '../RoleUtils';

/** Must stay in sync with client `CUSTOM_SIX_KEYS` in diceCustomSixMap.tsx */
export const ALLOWED_CUSTOM_SIX_KEYS = new Set(['star', 'crown']);

export const DEFAULT_DICE_CUSTOMIZATION: DiceCustomization = {
    number: false,
    colorNumber: '#000',
    colorBackground: '#fff',
};

const COLOR_MAX_LEN = 128;

function isSafeColorString(s: string): boolean {
    if (s.length < 1 || s.length > COLOR_MAX_LEN) return false;
    if (/[<>`\n\r]/.test(s)) return false;
    if (/javascript:/i.test(s)) return false;
    return true;
}

function normalizeCustomSix(raw: unknown): string | undefined {
    if (raw === undefined || raw === null) return undefined;
    if (typeof raw !== 'string') return undefined;
    const t = raw.trim();
    if (t.length === 0) return undefined;
    if (t.length > 32) return undefined;
    return ALLOWED_CUSTOM_SIX_KEYS.has(t) ? t : undefined;
}

/**
 * Validates request body for POST /change-dice. Returns error message or normalized dice.
 */
export function parseDiceCustomizationFromRequest(body: unknown): { ok: true; dice: DiceCustomization } | { ok: false; message: string } {
    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
        return { ok: false, message: 'Dice payload must be an object' };
    }
    const o = body as Record<string, unknown>;
    if (typeof o.number !== 'boolean') {
        return { ok: false, message: 'number must be a boolean' };
    }
    if (typeof o.colorNumber !== 'string' || typeof o.colorBackground !== 'string') {
        return { ok: false, message: 'colorNumber and colorBackground must be strings' };
    }
    const colorNumber = o.colorNumber.trim();
    const colorBackground = o.colorBackground.trim();
    if (!isSafeColorString(colorNumber) || !isSafeColorString(colorBackground)) {
        return { ok: false, message: 'Invalid color value' };
    }
    let customSix: string | undefined;
    if (o.customSix !== undefined && o.customSix !== null) {
        if (typeof o.customSix !== 'string') {
            return { ok: false, message: 'customSix must be a string key when present' };
        }
        const t = o.customSix.trim();
        if (t.length > 32) {
            return { ok: false, message: 'customSix key too long' };
        }
        if (t.length > 0 && !ALLOWED_CUSTOM_SIX_KEYS.has(t)) {
            return { ok: false, message: 'Unknown customSix key' };
        }
        customSix = t.length > 0 ? t : undefined;
    }
    return {
        ok: true,
        dice: {
            number: o.number,
            colorNumber,
            colorBackground,
            ...(customSix ? { customSix } : {}),
        },
    };
}

/**
 * Normalizes dice from stored user preferences for API / game (with role gate).
 */
export function diceCustomizationForRole(stored: DiceCustomization | undefined | null, role: Role): DiceCustomization {
    if (role === Role.Common) {
        return { ...DEFAULT_DICE_CUSTOMIZATION };
    }
    if (!stored || typeof stored !== 'object') {
        return { ...DEFAULT_DICE_CUSTOMIZATION };
    }
    const number = typeof stored.number === 'boolean' ? stored.number : DEFAULT_DICE_CUSTOMIZATION.number;
    const cn = typeof stored.colorNumber === 'string' ? stored.colorNumber.trim() : '';
    const cb = typeof stored.colorBackground === 'string' ? stored.colorBackground.trim() : '';
    const colorNumber = cn && isSafeColorString(cn) ? cn : DEFAULT_DICE_CUSTOMIZATION.colorNumber;
    const colorBackground = cb && isSafeColorString(cb) ? cb : DEFAULT_DICE_CUSTOMIZATION.colorBackground;
    const customSix = normalizeCustomSix(stored.customSix);
    return {
        number,
        colorNumber,
        colorBackground,
        ...(customSix ? { customSix } : {}),
    };
}
