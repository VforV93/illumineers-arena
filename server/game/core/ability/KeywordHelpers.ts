import * as Helpers from '../utils/Helpers';
import type { IKeywordProperties, KeywordNameOrProperties } from '../../Interfaces';
import type { PlayType } from '../Constants';
import { KeywordShiftType, ZoneName } from '../Constants';
import { KeywordName } from '../Constants';
import * as Contract from '../utils/Contract';
import type { Card } from '../card/Card';
import { KeywordInstance, KeywordWithCostValues, KeywordWithNumericValue, VanishKeywordInstance } from './KeywordInstance';
import * as EnumHelpers from '../utils/EnumHelpers';
import type { PlayCardAction } from './PlayCardAction';

export function parseKeywords(
    card: Card,
    expectedKeywordsRaw: string[],
    cardText: string,
): KeywordInstance[] {
    const expectedKeywords = EnumHelpers.checkConvertToEnum(expectedKeywordsRaw, KeywordName);

    const keywords: KeywordInstance[] = [];

    for (const keywordName of expectedKeywords) {
        if (isNumericType[keywordName]) {
            const keywordValueOrNull = parseNumericKeywordValueIfEnabled(keywordName, cardText, card.internalName);
            if (keywordValueOrNull != null) {
                keywords.push(new KeywordWithNumericValue(keywordName, card, keywordValueOrNull));
            }
        } else if (keywordName === KeywordName.Shift) {
            const keywordShiftValueParsed = parseKeywordShiftIfEnabled(cardText, card.internalName);
            if (keywordShiftValueParsed != null) {
                keywords.push(KeywordWithCostValues.getKeywordWithCostValuesFromShiftParams(KeywordName.Shift, card, keywordShiftValueParsed));
            }
        } else if (keywordName === KeywordName.Vanish) {
            const keywordVanishProps = {
                title: card.title + ' ' + card.subtitle,
                zoneFilter: ZoneName.Character
            };
            keywords.push(new VanishKeywordInstance(keywordName, card, keywordVanishProps));
        } else { // default case is a keyword with no params
            if (isKeywordEnabled(keywordName, cardText, card.internalName)) {
                keywords.push(new KeywordInstance(keywordName, card));
            }
        }
    }

    return keywords;
}

export function keywordFromProperties(properties: IKeywordProperties, card: Card) {
    switch (properties.keyword) {
        case KeywordName.Challenger:
        case KeywordName.Resist:
        case KeywordName.Singer:
        case KeywordName.SingTogether:
        case KeywordName.Boost:
            return new KeywordWithNumericValue(properties.keyword, card, properties.amount);

            // case KeywordName.Bounty:  // not sure which keyword should have implementation
            //     return new BountyKeywordInstance(properties.keyword, card, properties.ability);

            // case KeywordName.Coordinate:  // not sure which keyword should have implementation
            //     return new KeywordWithAbilityDefinition(properties.keyword, card, properties.ability);
        case KeywordName.Vanish:
            return new VanishKeywordInstance(properties.keyword, card, properties.ability);
        case KeywordName.Alert:
        case KeywordName.Bodyguard:
        case KeywordName.Evasive:
        case KeywordName.Reckless:
        case KeywordName.Rush:
        case KeywordName.Shift:
        case KeywordName.Support:
        case KeywordName.Ward:
            return new KeywordInstance(properties.keyword, card);

        default:
            throw new Error(`Keyword '${(properties as any).keyword}' is not implemented yet`);
    }
}

export const isNumericType: Record<KeywordName, boolean> = {
    [KeywordName.Bodyguard]: false,
    [KeywordName.Challenger]: true,
    [KeywordName.Evasive]: false,
    [KeywordName.Reckless]: false,
    [KeywordName.Resist]: true,
    [KeywordName.Rush]: false,
    [KeywordName.Shift]: false,
    [KeywordName.Singer]: true,
    [KeywordName.Support]: false,
    [KeywordName.Vanish]: false,
    [KeywordName.Ward]: false,
    [KeywordName.Alert]: false,
    [KeywordName.Boost]: true,
    [KeywordName.SingTogether]: true,
};

export const hasWhileInPlayAbility: Record<KeywordName, boolean> = {
    [KeywordName.Bodyguard]: false,
    [KeywordName.Challenger]: false,
    [KeywordName.Evasive]: false,
    [KeywordName.Reckless]: false,
    [KeywordName.Resist]: false,
    [KeywordName.Rush]: false,
    [KeywordName.Shift]: false,
    [KeywordName.Singer]: false,
    [KeywordName.Support]: false,
    [KeywordName.Vanish]: false,
    [KeywordName.Ward]: false,
    [KeywordName.Alert]: false,
    [KeywordName.Boost]: false,
    [KeywordName.SingTogether]: false,
    // [KeywordName.Hidden]: true, I leave this as an example in SWU, Hidden units can't be attacked the turn they are played.
    // There are no abilities that require to be refreshed during the game.
};

export interface IKeywordShiftResult {
    value: number | string;
    type: KeywordShiftType;
}

/**
 * Checks if the specific keyword is "enabled" in the text, i.e., if it is on by default
 * or is enabled as part of an ability effect.
 *
 * Should not be used for "numeric" keywords like raid and restore, see {@link parseNumericKeywordValueIfEnabled}.
 *
 * @returns null if the keyword is not enabled, or the numeric value if enabled
 */
function isKeywordEnabled(keyword: KeywordName, cardText: string, cardName: string): boolean {
    const regex = getRegexForKeyword(keyword);
    const matchIter = cardText.matchAll(regex);

    const match = matchIter.next();
    if (match.done) {
        return false;
    }

    if (matchIter.next().done !== true) {
        throw new Error(`Expected to match at most one instance of enabled keyword ${keyword} in card ${cardName}, but found multiple`);
    }

    return true;
}

/**
 * Checks if the specific keyword is "enabled" in the text, i.e., if it is on by default
 * or is enabled as part of an ability effect. Only checks for "numeric" keywords, meaning
 * keywords that have a numeric value like "Challenger 2" or "Resist 1".
 *
 * @returns null if the keyword is not enabled, or the numeric value if enabled
 */
function parseNumericKeywordValueIfEnabled(keyword: KeywordName, cardText: string, cardName: string): number | null {
    Contract.assertTrue([KeywordName.Challenger, KeywordName.Resist, KeywordName.Singer, KeywordName.Support, KeywordName.SingTogether, KeywordName.Boost].includes(keyword));

    const regex = getRegexForKeyword(keyword);
    const matchIter = cardText.matchAll(regex);

    const match = matchIter.next();
    if (match.done) {
        return null;
    }

    if (matchIter.next().done !== true) {
        throw new Error(`Expected to match at most one instance of enabled keyword ${keyword} in card ${cardName}, but found multiple`);
    }

    // regex capture group will be numeric keyword value
    return Number(match.value[1]);
}

// TODO: test this
export function parseKeywordShiftIfEnabled(cardText: string, cardName: string): IKeywordShiftResult | null {
    const regex = getRegexForKeyword(KeywordName.Shift);
    const regexPuppy = getRegexForKeyword(KeywordName.Shift, KeywordShiftType.Puppy);
    const regexUniversal = getRegexForKeyword(KeywordName.Shift, KeywordShiftType.Universal);
    const regexDiscard = getRegexForKeyword(KeywordName.Shift, KeywordShiftType.Discard);

    const matchIter = cardText.matchAll(regex);
    const matchPuppyIter = cardText.matchAll(regexPuppy);
    const matchUniversalIter = cardText.matchAll(regexUniversal);
    const matchDiscardIter = cardText.matchAll(regexDiscard);

    const match = matchIter.next();
    const matchPuppy = matchPuppyIter.next();
    const matchUniversal = matchUniversalIter.next();
    const matchDiscard = matchDiscardIter.next();

    if (match.done && matchPuppy.done && matchUniversal.done && matchDiscard.done) {
        return null;
    }

    if (matchIter.next().done !== true || matchPuppyIter.next().done !== true || matchUniversalIter.next().done !== true || matchDiscardIter.next().done !== true) {
        throw new Error(`Expected to match at most one instance of enabled keyword ${KeywordName.Shift} in card ${cardName}, but found multiple`);
    }

    if (matchUniversal.value) {
        const result: IKeywordShiftResult = { value: Number(matchUniversal.value[1]), type: KeywordShiftType.Universal };
        return result;
    }

    if (matchPuppy.value) {
        const result: IKeywordShiftResult = { value: Number(matchPuppy.value[1]), type: KeywordShiftType.Puppy };
        return result;
    }

    if (matchDiscard.value) {
        const result: IKeywordShiftResult = { value: String(matchDiscard.value[1]), type: KeywordShiftType.Discard };
        return result;
    }

    const result: IKeywordShiftResult = { value: Number(match.value[1]), type: KeywordShiftType.Default };
    return result;
}

function getRegexForKeyword(keyword: KeywordName, shiftType?: KeywordShiftType) {
    // these regexes check that the keyword is starting on its own line, indicating that it's not part of an ability text.
    // For numeric keywords, the regex also grabs the numeric value after the keyword as a capture group.
    // For Smuggle, this also captures the aspects that are part of the Smuggle cost.
    // Does not capture any ability text for Bounty or Coordinate since that must provided explicitly in the card implementation.

    switch (keyword) {
        // Non-numeric keywords: match old format `Keyword (desc)` and new format `<Keyword>`
        case KeywordName.Bodyguard:
            return /(?:^|\s|<)Bodyguard(?=>(?:\s|$)|>?\s*\()/g;
        case KeywordName.Evasive:
            return /(?:^|\s|<)Evasive(?=>(?:\s|$)|>?\s*\()/g;
        case KeywordName.Reckless:
            return /(?:^|\s|<)Reckless(?=>(?:\s|$)|>?\s*\()/g;
        case KeywordName.Rush:
            return /(?:^|\s|<)Rush(?=>(?:\s|$)|>?\s*\()/g;
        case KeywordName.Support:
            return /(?:^|\s|<)Support(?=>(?:\s|$)|>?\s*\()/g;
        case KeywordName.Vanish:
            return /(?:^|\s|<)Vanish(?=>(?:\s|$)|>?\s*\()/g;
        case KeywordName.Ward:
            return /(?:^|\s|<)Ward(?=>(?:\s|$)|>?\s*\()/g;
        case KeywordName.Alert:
            return /(?:^|\s|<)Alert(?=>(?:\s|$)|>?\s*\()/g;
        // Numeric keywords: match old format `Keyword N (desc)` and new format `<Keyword N>`
        case KeywordName.Challenger:
            return /(?:^|\s|<)Challenger>?\s*\+\s*(\d+)(?=\s*(?:\(|>))/g;
        case KeywordName.Resist:
            return /(?:^|\s|<)Resist>?\s*\+\s*(\d+)(?=\s*(?:\(|>))/g;
        case KeywordName.Singer:
            return /(?:^|\s|<)Singer>?\s+(\d+)(?=\s*(?:\(|>))/g;
        case KeywordName.Boost:
            return /(?:^|\s|<)Boost>?\s+(\d+)(?=\s*(?:\(|>))/g;
        case KeywordName.SingTogether:
            return /(?:^|\s|<)Sing Together>?\s+(\d+)(?=\s*(?:\(|>))/g;
        case KeywordName.Shift:
            switch (shiftType) {
                case KeywordShiftType.Puppy:
                    return /\bPuppy\s+Shift\s*(\d+)/g;
                case KeywordShiftType.Universal:
                    return /\bUniversal\s+Shift\s*(\d+)/g;
                case KeywordShiftType.Discard:
                    return /\bShift:\s*Discard\s+(?:an|a)\s+(action|item|character|song|location)\s+card/g;
                default:
                    return /(?:<Shift>|Shift)\s*(\d+)/g;
            }
        default:
            throw new Error(`Keyword '${keyword}' is not implemented yet`);
    }
}

export function getCheapestPlayAction<TAbility extends PlayCardAction>(playType: PlayType, actions: TAbility[]): PlayCardAction | null {
    const nonMatchingActions = actions.filter((action) => action.playType !== playType);
    Contract.assertTrue(nonMatchingActions.length === 0, `Found at least one action that is not a ${playType} play action`);

    if (actions.length === 0) {
        return null;
    }
    if (actions.length === 1) {
        return actions[0];
    }

    let cheapestAction = null;
    let cheapestAmount = Infinity;
    for (const action of actions) {
        Contract.assertTrue(action.isPlayCardAbility());
        const cost = action.getAdjustedCost(action.createContext());
        if (cost < cheapestAmount) {
            cheapestAmount = cost;
            cheapestAction = action;
        }
    }

    return cheapestAction;
}

export function keywordDescription(keyword: KeywordNameOrProperties): string {
    if (typeof keyword === 'string') {
        return Helpers.capitalize(keyword);
    }

    if ('amount' in keyword) {
        return `${Helpers.capitalize(keyword.keyword)} ${keyword.amount}`;
    }

    return Helpers.capitalize(keyword.keyword);
}