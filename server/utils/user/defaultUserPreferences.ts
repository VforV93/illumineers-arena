import type { UserPreferences } from '../../services/MongoDBInterfaces';
import type { Role } from '../RoleUtils';
import { DEFAULT_DICE_CUSTOMIZATION, diceCustomizationForRole } from '../dice/diceCustomization';

/** Preferences after merging DB mirror + catalog defaults (always safe for gameplay / API). */
export type EffectiveUserPreferences = Required<
    Pick<UserPreferences, 'avatar' | 'cardback' | 'background' | 'dice' | 'sound'>
> &
Pick<UserPreferences, 'title' | 'banner'>;

const getDefaultSoundPreferences = (): NonNullable<UserPreferences['sound']> => ({
    muteAllSound: false,
    muteCardAndButtonClickSound: false,
    muteChatSound: false,
    muteYourTurn: false,
    muteOpponentFoundSound: false,
});

export function getDefaultUserPreferences(): EffectiveUserPreferences {
    return {
        avatar: 'avatar/common/115_tfc/avatar.webp',
        cardback: 'cardback/default/lorcana.webp',
        background: 'background/default/default.webp',
        dice: { ...DEFAULT_DICE_CUSTOMIZATION },
        sound: getDefaultSoundPreferences(),
    };
}

function isNonEmptyString(v: unknown): v is string {
    return typeof v === 'string' && v.length > 0;
}

/**
 * Merges optional Mongo `preferences` with cosmetic/sound defaults and role-aware dice rules.
 * Persisted document shape: read `userData.preferences` or `AuthenticatedUser#getRawPreferences`.
 */
export function mergeStoredPreferencesWithDefaults(
    stored: UserPreferences | undefined,
    role: Role
): EffectiveUserPreferences {
    const d = getDefaultUserPreferences();
    const p = stored ?? {};
    return {
        avatar: isNonEmptyString(p.avatar) ? p.avatar : d.avatar,
        cardback: isNonEmptyString(p.cardback) ? p.cardback : d.cardback,
        background: isNonEmptyString(p.background) ? p.background : d.background,
        ...(isNonEmptyString(p.title) ? { title: p.title } : {}),
        ...(isNonEmptyString(p.banner) ? { banner: p.banner } : {}),
        dice: diceCustomizationForRole(p.dice, role),
        sound: { ...d.sound, ...p.sound },
    };
}
