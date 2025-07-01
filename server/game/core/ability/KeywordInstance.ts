import type { Card } from '../card/Card';
import type { KeywordName } from '../Constants';

export class KeywordInstance {
    public readonly name: KeywordName;

    private readonly card: Card;

    /*
     * If false, this keyword instance requires some explicit implementation data
     * (such as a Bounty ability definition) that has not yet been provided
     */
    // eslint-disable-next-line @typescript-eslint/class-literal-property-style
    public get isFullyImplemented(): boolean {
        return true;
    }

    public constructor(name: KeywordName, card: Card) {
        this.name = name;
        this.card = card;
    }

    // public hasNumericValue(): this is KeywordWithNumericValue {
    //     return false;
    // }

    // public hasCostValue(): this is KeywordWithCostValues {
    //     return false;
    // }

    // public hasAbilityDefinition(): this is KeywordWithAbilityDefinition {
    //     return false;
    // }

    public valueOf() {
        return this.name;
    }
}