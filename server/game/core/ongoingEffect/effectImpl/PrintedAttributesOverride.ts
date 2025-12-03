import type { KeywordInstance } from '../../ability/KeywordInstance';
import type { CardType, InkColor, Subtype } from '../../Constants';

export interface PrintedAttributesOverride {
    title?: string;
    subtitle?: string;
    inkColors?: InkColor[];
    printedType?: CardType;
    printedCost?: number;
    printedStrength?: number;
    printedWillpower?: number;
    printedQuestValue?: number;
    printedMoveCost?: number;
    printedSubtype?: Set<Subtype>;
    printedSinger?: number;
    printedKeywords?: KeywordInstance[];
}

export function getPrintedAttributesOverride<K extends keyof PrintedAttributesOverride>(
    attribute: K,
    overrides: PrintedAttributesOverride[],
): PrintedAttributesOverride[K] | undefined {
    for (let index = overrides.length - 1; index >= 0; index--) {
        if (overrides[index][attribute] != null) {
            return overrides[index][attribute];
        }
    }
    return undefined;
}