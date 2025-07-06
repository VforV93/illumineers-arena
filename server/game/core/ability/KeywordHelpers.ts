import * as Helpers from '../utils/Helpers';
import type { KeywordNameOrProperties } from '../../Interfaces';
import { KeywordName } from '../Constants';


export const hasWhileInPlayAbility: Record<KeywordName, boolean> = {
    [KeywordName.Bodyguard]: false,
    [KeywordName.Challanger]: false,
    [KeywordName.Evasive]: false,
    [KeywordName.Reckless]: false,
    [KeywordName.Resist]: false,
    [KeywordName.Rush]: false,
    [KeywordName.Shift]: false,
    [KeywordName.Singer]: false,
    [KeywordName.Support]: false,
    [KeywordName.Vanish]: false,
    [KeywordName.Ward]: false,
    // [KeywordName.Hidden]: true, I leave this as an example in SWU, Hidden units can't be attacked the turn they are played.
    // There are no abilities that require to be refreshed during the game.
};

export function keywordDescription(keyword: KeywordNameOrProperties): string {
    if (typeof keyword === 'string') {
        return Helpers.capitalize(keyword);
    }

    if ('amount' in keyword) {
        return `${Helpers.capitalize(keyword.keyword)} ${keyword.amount}`;
    }

    return Helpers.capitalize(keyword.keyword);
}