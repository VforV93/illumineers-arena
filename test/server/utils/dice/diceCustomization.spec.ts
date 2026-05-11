/**
 * Unit tests for server/utils/dice/diceCustomization.ts
 */

import {
    DEFAULT_DICE_CUSTOMIZATION,
    diceCustomizationForRole,
} from '../../../../server/utils/dice/diceCustomization';
import { Role } from '../../../../server/utils/RoleUtils';

describe('diceCustomizationForRole', () => {
    it('returns defaults when stored is missing', () => {
        expect(diceCustomizationForRole(undefined, Role.Common)).toEqual(DEFAULT_DICE_CUSTOMIZATION);
        expect(diceCustomizationForRole(null, Role.Legendary)).toEqual(DEFAULT_DICE_CUSTOMIZATION);
    });

    it('applies stored colors for Role.Common (catalog dice skins)', () => {
        const midnight = {
            number: false,
            colorNumber: '#f5f5f5',
            colorBackground: ['#1a1a1a', '#2d2d2d'],
        };
        expect(diceCustomizationForRole(midnight, Role.Common)).toEqual(midnight);
    });

    it('strips customSix for Role.Common even when stored', () => {
        const stored = {
            number: true,
            colorNumber: '#fff',
            colorBackground: ['#000'],
            customSix: 'star',
        };
        const out = diceCustomizationForRole(stored, Role.Common);
        expect(out.customSix).toBeUndefined();
        expect(out.colorNumber).toBe('#fff');
    });

    it('preserves customSix for premium roles', () => {
        const stored = {
            number: true,
            colorNumber: '#fff',
            colorBackground: ['#000'],
            customSix: 'star',
        };
        expect(diceCustomizationForRole(stored, Role.Legendary)).toEqual(stored);
    });
});
