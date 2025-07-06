import type { KeywordName } from './core/Constants';

// /** Ability types with gain contdition */ NEXT TO BE IMPLEMENTED
// export type IConstantAbilityPropsWithGainCondition<TSource extends IUpgradeCard, TTarget extends Card> = IConstantAbilityProps<TTarget> & IGainCondition<TSource>;
// export type ITriggeredAbilityPropsWithGainCondition<TSource extends IUpgradeCard, TTarget extends Card> = ITriggeredAbilityProps<TTarget> & IGainCondition<TSource>;
// export type ITriggeredAbilityBasePropsWithGainCondition<TSource extends IUpgradeCard, TTarget extends Card> = ITriggeredAbilityBaseProps<TTarget> & IGainCondition<TSource>;
// export type IActionAbilityPropsWithGainCondition<TSource extends IUpgradeCard, TTarget extends Card> = IActionAbilityProps<TTarget> & IGainCondition<TSource>;
// export type IReplacementEffectAbilityPropsWithGainCondition<TSource extends IUpgradeCard, TTarget extends Card> = IReplacementEffectAbilityProps<TTarget> & IGainCondition<TSource>;

// export type IAbilityPropsWithType<TSource extends Card = Card> =
//   ITriggeredAbilityPropsWithType<TSource> |
//   IActionAbilityPropsWithType<TSource> |
//   IConstantAbilityPropsWithType<TSource> |
//   IReplacementEffectAbilityPropsWithType<TSource>;

interface IKeywordPropertiesBase {
    keyword: KeywordName;
}

interface IBodyguardKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Bodyguard;
}

interface IChallangerKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Challanger;
}

interface IEvasiveKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Evasive;
}

interface IRecklessKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Reckless;
}

interface IResistKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Resist;
}

interface IRushKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Rush;
}

interface IShiftKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Shift;
}

interface ISingerKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Singer;
}

interface ISupportKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Support;
}

interface IVanishKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Vanish;
}

interface IWardKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Ward;
}

export type IKeywordProperties =
  | IBodyguardKeywordProperties
  | IChallangerKeywordProperties
  | IEvasiveKeywordProperties
  | IRecklessKeywordProperties
  | IResistKeywordProperties
  | IRushKeywordProperties
  | IShiftKeywordProperties
  | ISingerKeywordProperties
  | ISupportKeywordProperties
  | IVanishKeywordProperties
  | IWardKeywordProperties;


/** List of keywords that don't have any additional parameters */
export type NonParameterKeywordName =
  | KeywordName.Bodyguard
  | KeywordName.Evasive
  | KeywordName.Reckless
  | KeywordName.Rush
  | KeywordName.Shift
  | KeywordName.Support
  | KeywordName.Vanish
  | KeywordName.Ward;

export type KeywordNameOrProperties = IKeywordProperties | NonParameterKeywordName;