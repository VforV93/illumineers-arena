import type { DiceCustomization } from '../../services/MongoDBInterfaces';
import { Role } from '../RoleUtils';

/** Must stay in sync with client `CUSTOM_SIX_KEYS` in diceCustomSixMap.tsx */
export const ALLOWED_CUSTOM_SIX_KEYS = new Set(['star', 'lorcana']);

export const MAX_DICE_BG_COLORS = 12;

export const DEFAULT_DICE_CUSTOMIZATION: DiceCustomization = {
    number: false,
    colorNumber: '#000',
    colorBackground: ['#ffffff', '#f0f0f0'],
};

const COLOR_MAX_LEN = 128;

function isSafeColorString(s: string): boolean {
    if (s.length < 1 || s.length > COLOR_MAX_LEN) {
        return false;
    }
    if ((/[<>`\n\r]/).test(s)) {
        return false;
    }
    if ((/javascript:/i).test(s)) {
        return false;
    }
    return true;
}

function normalizeCustomSix(raw: unknown): string | undefined {
    if (raw === undefined || raw === null) {
        return undefined;
    }
    if (typeof raw !== 'string') {
        return undefined;
    }
    const t = raw.trim();
    if (t.length === 0) {
        return undefined;
    }
    if (t.length > 32) {
        return undefined;
    }
    return ALLOWED_CUSTOM_SIX_KEYS.has(t) ? t : undefined;
}

function parseColorBackgroundFromRequest(raw: unknown): { ok: true; colors: string[] } | { ok: false; message: string } {
    if (typeof raw === 'string') {
        const t = raw.trim();
        if (t.length === 0) {
            return { ok: false, message: 'colorBackground must not be empty' };
        }
        if (!isSafeColorString(t)) {
            return { ok: false, message: 'Invalid color value' };
        }
        return { ok: true, colors: [t] };
    }
    if (!Array.isArray(raw)) {
        return { ok: false, message: 'colorBackground must be a string or array of strings' };
    }
    if (raw.length === 0 || raw.length > MAX_DICE_BG_COLORS) {
        return { ok: false, message: 'Invalid colorBackground array length' };
    }
    const colors: string[] = [];
    for (const item of raw) {
        if (typeof item !== 'string') {
            return { ok: false, message: 'colorBackground array must contain only strings' };
        }
        const t = item.trim();
        if (t.length === 0) {
            return { ok: false, message: 'colorBackground entries must not be empty' };
        }
        if (!isSafeColorString(t)) {
            return { ok: false, message: 'Invalid color value' };
        }
        colors.push(t);
    }
    return { ok: true, colors };
}

function normalizeStoredColorBackground(stored: DiceCustomization['colorBackground'] | unknown): string[] {
    if (Array.isArray(stored)) {
        const out: string[] = [];
        for (const item of stored) {
            if (typeof item !== 'string') {
                continue;
            }
            const t = item.trim();
            if (t.length === 0 || !isSafeColorString(t)) {
                continue;
            }
            out.push(t);
            if (out.length >= MAX_DICE_BG_COLORS) {
                break;
            }
        }
        if (out.length > 0) {
            return out;
        }
    }
    if (typeof stored === 'string') {
        const t = stored.trim();
        if (t.length > 0 && isSafeColorString(t)) {
            return [t];
        }
    }
    return [...DEFAULT_DICE_CUSTOMIZATION.colorBackground];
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
    if (typeof o.colorNumber !== 'string') {
        return { ok: false, message: 'colorNumber must be a string' };
    }
    const colorNumber = o.colorNumber.trim();
    if (!isSafeColorString(colorNumber)) {
        return { ok: false, message: 'Invalid color value' };
    }
    const bgParsed = parseColorBackgroundFromRequest(o.colorBackground);
    if (bgParsed.ok === false) {
        return { ok: false, message: bgParsed.message };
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
            colorBackground: bgParsed.colors,
            ...(customSix ? { customSix } : {}),
        },
    };
}

/**
 * Normalizes dice from stored user preferences for API / game.
 * {@link Role.Common} users keep catalog-equipped colors but never receive `customSix`
 * (premium dice faces); that field is stripped even if present in stored prefs.
 */
export function diceCustomizationForRole(stored: DiceCustomization | undefined | null, role: Role): DiceCustomization {
    if (!stored || typeof stored !== 'object') {
        return { ...DEFAULT_DICE_CUSTOMIZATION };
    }
    const number = typeof stored.number === 'boolean' ? stored.number : DEFAULT_DICE_CUSTOMIZATION.number;
    const cn = typeof stored.colorNumber === 'string' ? stored.colorNumber.trim() : '';
    const colorNumber = cn.length > 0 && isSafeColorString(cn) ? cn : DEFAULT_DICE_CUSTOMIZATION.colorNumber;
    const colorBackground = normalizeStoredColorBackground(stored.colorBackground);
    let customSix = normalizeCustomSix(stored.customSix);
    if (role === Role.Common) {
        customSix = undefined;
    }
    return {
        number,
        colorNumber,
        colorBackground,
        ...(customSix ? { customSix } : {}),
    };
}
