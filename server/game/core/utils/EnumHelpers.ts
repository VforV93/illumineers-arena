import type { CardTypeFilter, MoveZoneDestination, Subtype } from '../Constants';
import { CardType, DeckZoneDestination, RelativePlayer, WildcardSubtype } from '../Constants';
import { WildcardCardType, WildcardZoneName, ZoneName, type ZoneFilter, type SubtypeFilter } from '../Constants';
import type { Player } from '../Player';
import * as Helpers from './Helpers';

/**
 * Convert a set of strings to map to an enum type, throw if any of them is not a legal value
 * @param values - The string or array of strings to convert
 * @param enumObj - The enum object to convert against
 * @returns Array of enum values that match the input strings
 * @throws Error if any input string doesn't match an enum value
 */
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

// return true if the passed value is a member of the given enum type (case-sensitive)
export function isEnumValue<T>(value: string, enumObj: T): boolean {
    return Object.values(enumObj).indexOf(value) >= 0;
}

export const isPlay = (zone: ZoneFilter): zone is ZoneName.Character | ZoneName.Location | ZoneName.Item | WildcardZoneName.AnyPlay => {
    switch (zone) {
        case ZoneName.Character:
        case ZoneName.Location:
        case ZoneName.Item:
        case WildcardZoneName.AnyPlay:
            return true;
        default:
            return false;
    }
};

export const isAttackableZone = (zone: ZoneFilter) => {
    switch (zone) {
        case ZoneName.Character:
        case ZoneName.Location:
            return true;
        default:
            return false;
    }
};

export const isHiddenFromOpponent = (zone: ZoneFilter, zoneController: RelativePlayer) => {
    switch (zone) {
        case ZoneName.Hand:
        case ZoneName.Inkwell:
            // TODO: switching this to be 'zoneController === RelativePlayer.Self' breaks a lot of tests for some reason
            return zoneController !== RelativePlayer.Opponent;
        case ZoneName.Deck:
            return true;
        default:
            return false;
    }
};

// return true if the card zone matches one of the allowed zone filters
export const cardZoneMatches = (cardZone: ZoneName, zoneFilter: ZoneFilter | ZoneFilter[]) => {
    if (!Array.isArray(zoneFilter)) {
        zoneFilter = [zoneFilter];
    }

    return zoneFilter.some((allowedZone) => {
        switch (allowedZone) {
            case WildcardZoneName.Any:
                return true;
            case WildcardZoneName.AnyPlay:
                return isPlay(cardZone);
            case WildcardZoneName.AnyAttackable:
                return isAttackableZone(cardZone);
            default:
                return cardZone === allowedZone;
        }
    });
};

/** Converts a MoveZoneDestination to a ZoneName by converting deck move zones to ZoneName.Deck */
export const asConcreteZone = (zoneName: ZoneName | MoveZoneDestination): ZoneName => {
    return zoneName === DeckZoneDestination.DeckBottom || zoneName === DeckZoneDestination.DeckTop
        ? ZoneName.Deck
        : zoneName;
};

export const zoneMoveRequiresControllerReset = (prevZone: ZoneName, nextZone: MoveZoneDestination): boolean => {
    const nextZoneName = asConcreteZone(nextZone);
    return (isPlay(prevZone) || prevZone === ZoneName.Inkwell) && !(isPlay(nextZoneName) || nextZoneName === ZoneName.Inkwell);
};

// return true if the card zone matches one of the allowed zone filters
export const cardTypeMatches = (cardType: CardType, cardTypeFilter: CardTypeFilter | CardTypeFilter[]) => {
    if (!Array.isArray(cardTypeFilter)) { // TODO: replace this with helper function!
        cardTypeFilter = [cardTypeFilter];
    }

    return cardTypeFilter.some((allowedCardType) => {
        switch (allowedCardType) {
            case WildcardCardType.Any:
                return true;
            case WildcardCardType.ActionNoSong:
                return isActionNoSong(cardType);
            case CardType.Action:
                return isAction(cardType);
            default:
                return cardType === allowedCardType;
        }
    });
};

// write here a function similar to cardTypeMatches, but for SubtypeFilter
export const subtypeMatches = (cardSubtypes: Set<Subtype>, subtypeFilter: SubtypeFilter | SubtypeFilter[]) => {
    if (!Array.isArray(subtypeFilter)) {
        subtypeFilter = [subtypeFilter];
    }

    const cardSubtypesArray = Array.from(cardSubtypes);

    return cardSubtypesArray.some((cardSubtype) =>
        subtypeFilter.some((allowedSubtype) => {
            switch (allowedSubtype) {
                case WildcardSubtype.Any:
                    return true;
                default:
                    return cardSubtype === allowedSubtype;
            }
        })
    );
};

export const isDeckMoveZone = (zoneName: MoveZoneDestination): boolean => {
    return zoneName === DeckZoneDestination.DeckBottom || zoneName === DeckZoneDestination.DeckTop;
};


export const isActionNoSong = (cardType: CardTypeFilter) => {
    switch (cardType) {
        case CardType.Action:
            return true;
        default:
            return false;
    }
};

export const isAction = (cardType: CardTypeFilter) => {
    switch (cardType) {
        case CardType.Action:
        case CardType.Song:
            return true;
        default:
            return false;
    }
};

export const isCharacter = (cardType: CardTypeFilter) => {
    switch (cardType) {
        case CardType.Character:
            return true;
        default:
            return false;
    }
};

export const asRelativePlayer = (player: Player, otherPlayer: Player): RelativePlayer => {
    return player === otherPlayer ? RelativePlayer.Self : RelativePlayer.Opponent;
};

export const getCardTypesForFilter = (cardTypeFilter: CardTypeFilter): CardType[] => {
    switch (cardTypeFilter) {
        case WildcardCardType.Any:
            return [CardType.Character, CardType.Item, CardType.Location, CardType.Action, CardType.Song];
        case WildcardCardType.ActionNoSong:
            return [CardType.Action];
        case WildcardCardType.NonCharacter:
            return [CardType.Action, CardType.Item, CardType.Location, CardType.Song];
        case WildcardCardType.Playable:
            return [CardType.Action, CardType.Character, CardType.Item, CardType.Location, CardType.Song];
        default:
            return [cardTypeFilter];
    }
};

export const asConcretePlayer = (player: Player | RelativePlayer, contextPlayer: Player): Player => {
    if (player === RelativePlayer.Self) {
        return contextPlayer;
    } else if (player === RelativePlayer.Opponent) {
        return contextPlayer.opponent;
    }
    return player;
};
