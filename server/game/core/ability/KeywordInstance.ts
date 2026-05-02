import type { IAbilityPropsWithType, IKeywordProperties, ITriggeredAbilityBaseProps } from '../../Interfaces';
import type { Card } from '../card/Card';
import { WildcardSubtype } from '../Constants';
import type { SubtypeFilter, CardTypeFilter } from '../Constants';
import { Subtype } from '../Constants';
import { CardType, EffectName, KeywordShiftType, RelativePlayer, type KeywordName } from '../Constants';
import * as Contract from '../utils/Contract';
import * as EnumHelpers from '../utils/EnumHelpers';
import type { IKeywordShiftResult } from './KeywordHelpers';

export class KeywordInstance {
    public readonly name: KeywordName;

    private readonly card: Card;

    public get isBlank() {
        if (EnumHelpers.isHiddenFromOpponent(this.card.zoneName, RelativePlayer.Self) && this.hasCostValue()) {
            return false;
        }

        if (this.card.isBlank()) {
            return true;
        }

        const blankedKeywords = this.card.getOngoingEffectValues<IKeywordProperties | IKeywordProperties[]>(EffectName.LoseKeyword);
        return blankedKeywords.some((blanked) => {
            const props = Array.isArray(blanked) ? blanked : [blanked];
            return props.some((p) => p.keyword === this.name);
        });
    }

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

    public hasNumericValue(): this is KeywordWithNumericValue {
        return false;
    }

    public hasCostValue(): this is KeywordWithCostValues {
        return false;
    }

    public hasAbilityDefinition(): this is KeywordWithAbilityDefinition {
        return false;
    }

    public isVanish(): this is VanishKeywordInstance {
        return false;
    }

    public valueOf() {
        return this.name;
    }
}


export class KeywordWithNumericValue extends KeywordInstance {
    public constructor(
        name: KeywordName,
        card: Card,
        public readonly value: number
    ) {
        super(name, card);
    }

    public override hasNumericValue(): this is KeywordWithNumericValue {
        return true;
    }
}

export class KeywordWithCostValues extends KeywordInstance {
    public constructor(
        name: KeywordName,
        card: Card,
        public readonly inkcost: number,
        public readonly additionalCosts: boolean,
        public readonly discardCardTypeFilter?: CardTypeFilter,
        public readonly targetCardName?: string,
        public readonly targetCardSubtype?: SubtypeFilter,
    ) {
        super(name, card);
    }

    public override hasCostValue(): this is KeywordWithCostValues {
        return true;
    }

    // TODO: test this
    public static getKeywordWithCostValuesFromShiftParams(keywordName: KeywordName, card: Card, params: IKeywordShiftResult): KeywordWithCostValues {
        const { value, type } = params;
        let inkcost = 0;
        let discardCardTypeFilter: CardTypeFilter | null = null;
        let targetCardName: string | null = null;
        let targetCardSubtype: SubtypeFilter | null = null;
        const additionalCosts = false;

        switch (type) {
            case KeywordShiftType.Discard:
                discardCardTypeFilter = EnumHelpers.checkConvertToEnum(String(value), CardType)[0];
                targetCardName = card.title;
                break;
            case KeywordShiftType.Universal:
                inkcost = Number(value);
                targetCardSubtype = WildcardSubtype.Any;
                break;
            case KeywordShiftType.Puppy:
                inkcost = Number(value);
                targetCardSubtype = Subtype.Puppy;
                break;
            case KeywordShiftType.Default:
                inkcost = Number(value);
                targetCardName = card.title;
                break;
            default:
                Contract.fail(`Invalid keyword shift type: ${type}`);
        }

        return new KeywordWithCostValues(keywordName, card, inkcost, additionalCosts, discardCardTypeFilter, targetCardName, targetCardSubtype);
    }

    public getShiftSummaryInfo(): { name: string; number?: number } {
        if (this.discardCardTypeFilter != null) {
            return { name: 'discard shift' };
        }
        if (this.targetCardSubtype === Subtype.Puppy) {
            return { name: 'puppy shift', number: this.inkcost };
        }
        if (this.targetCardSubtype === WildcardSubtype.Any) {
            return { name: 'universal shift', number: this.inkcost };
        }
        return { name: 'shift', number: this.inkcost };
    }
}

export class KeywordWithAbilityDefinition<TSource extends Card = Card, TAbilityProps = IAbilityPropsWithType<TSource>> extends KeywordInstance {
    private _abilityProps?: TAbilityProps = null;

    public get abilityProps() {
        if (this._abilityProps == null) {
            Contract.fail(`Attempting to read property 'abilityProps' on a ${this.name} ability before it is defined`);
        }

        return this._abilityProps;
    }

    public override hasAbilityDefinition(): this is KeywordWithAbilityDefinition {
        return true;
    }

    public override get isFullyImplemented(): boolean {
        return this._abilityProps != null;
    }

    /** @param abilityProps Optional, but if not provided must be provided via `abilityProps` */
    public constructor(name: KeywordName, card: Card, abilityProps: TAbilityProps = null) {
        super(name, card);
        this._abilityProps = abilityProps;
    }

    public setAbilityProps(abilityProps: TAbilityProps) {
        Contract.assertNotNullLike(abilityProps, `Attempting to set null ability definition for ${this.name}`);
        Contract.assertIsNullLike(this._abilityProps, `Attempting to set ability definition for ${this.name} but it already has a value`);

        this._abilityProps = abilityProps;
    }
}

export class VanishKeywordInstance<TSource extends Card = Card> extends KeywordWithAbilityDefinition<TSource, Omit<ITriggeredAbilityBaseProps<TSource>, 'canBeTriggeredBy'>> {
    public override isVanish(): this is VanishKeywordInstance {
        return true;
    }
}