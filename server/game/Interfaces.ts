import type { AbilityContext } from './core/ability/AbilityContext';
import type { Card } from './core/card/Card';
import type { AbilityType, RelativePlayer, RelativePlayerFilter } from './core/Constants';
import { type CardTypeFilter, type EventName } from './core/Constants';
import type { Duration, KeywordName, ZoneFilter } from './core/Constants';
import type Game from './core/Game';
import type { DelayedEffectType } from './gameSystems/DelayedEffectSystem';
import type { Player } from './core/Player';
import type { OngoingCardEffect } from './core/ongoingEffect/OngoingCardEffect';
import type { OngoingPlayerEffect } from './core/ongoingEffect/OngoingPlayerEffect';
import type { DeckZone } from './core/zone/DeckZone';
import type { HandZone } from './core/zone/HandZone';
import type { InkwellZone } from './core/zone/InkwellZone';
import type { PlayZone } from './core/zone/PlayZone';
import type { DiscardZone } from './core/zone/DiscardZone';

// ********************************************** EXPORTED TYPES **********************************************
export interface IOngoingEffectProps<TTarget> {
    targetZoneFilter?: ZoneFilter;
    sourceZoneFilter?: ZoneFilter | ZoneFilter[];
    targetCardTypeFilter?: any;
    matchTarget?: TTarget | ((target: TTarget, context: AbilityContext) => boolean);
    duration?: Duration;
    condition?: (context: AbilityContext) => boolean;
    until?: WhenType;
    ability?: any;  // PlayerOrCardAbility
    target?: TTarget | TTarget[];
    cannotBeCancelled?: boolean;
    optional?: boolean;
    delayedEffectType?: DelayedEffectType;
    isLastingEffect?: boolean;
}

export type WhenType<TSource extends Card = Card> = {
    [EventNameValue in EventName]?: (event: any, context?: any) => boolean;  // TriggeredAbilityContext<TSource>
};

// /** Ability types with gain contdition */ NEXT TO BE IMPLEMENTED
// export type IConstantAbilityPropsWithGainCondition<TSource extends IUpgradeCard, TTarget extends Card> = IConstantAbilityProps<TTarget> & IGainCondition<TSource>;
// export type ITriggeredAbilityPropsWithGainCondition<TSource extends IUpgradeCard, TTarget extends Card> = ITriggeredAbilityProps<TTarget> & IGainCondition<TSource>;
// export type ITriggeredAbilityBasePropsWithGainCondition<TSource extends IUpgradeCard, TTarget extends Card> = ITriggeredAbilityBaseProps<TTarget> & IGainCondition<TSource>;
// export type IActionAbilityPropsWithGainCondition<TSource extends IUpgradeCard, TTarget extends Card> = IActionAbilityProps<TTarget> & IGainCondition<TSource>;
// export type IReplacementEffectAbilityPropsWithGainCondition<TSource extends IUpgradeCard, TTarget extends Card> = IReplacementEffectAbilityProps<TTarget> & IGainCondition<TSource>;

export type IConstantAbilityPropsWithType<TSource extends Card = Card> = IConstantAbilityProps<TSource> & {
    type: AbilityType.Constant;
};

export type IAbilityPropsWithType<TSource extends Card = Card> = IConstantAbilityPropsWithType<TSource>;
//   ITriggeredAbilityPropsWithType<TSource> |
//   IActionAbilityPropsWithType<TSource> |
//   IConstantAbilityPropsWithType<TSource> |
//   IReplacementEffectAbilityPropsWithType<TSource>;

/** Interface definition for addConstantAbility */
export interface IConstantAbilityProps<TSource extends Card = Card> {
    title: string;
    sourceZoneFilter?: ZoneFilter | ZoneFilter[];

    /** A handler to enable or disable the ability's effects depending on game context */
    condition?: (context: AbilityContext<TSource>) => boolean;

    /** A handler to determine if a specific card is impacted by the ability effect */
    matchTarget?: (card: Card, context?: AbilityContext<TSource>) => boolean;
    targetController?: RelativePlayerFilter;
    targetZoneFilter?: ZoneFilter;
    targetCardTypeFilter?: CardTypeFilter | CardTypeFilter[];
    cardName?: string;
    uuid?: string;
    ongoingEffect: IOngoingEffectGenerator | IOngoingEffectGenerator[];
    createCopies?: boolean;
    abilityIdentifier?: string;
}

export interface IOngoingPlayerEffectProps extends IOngoingEffectProps<Player> {
    targetController?: RelativePlayerFilter;
}

export interface IOngoingCardEffectProps extends IOngoingEffectProps<Card> {
    targetController?: RelativePlayer;
}

export type IOngoingCardOrPlayerEffectProps<TTarget extends Card | Player> = TTarget extends Card ? IOngoingCardEffectProps : IOngoingPlayerEffectProps;
export type IOngoingCardOrPlayerEffect<TTarget extends Card | Player> = TTarget extends Card ? OngoingCardEffect : OngoingPlayerEffect;

export type IOngoingCardOrPlayerEffectGenerator<TTarget extends Card | Player> = (game: Game, source: Card, props: IOngoingCardOrPlayerEffectProps<TTarget>) => IOngoingCardOrPlayerEffect<TTarget>;
export type IOngoingCardEffectGenerator = IOngoingCardOrPlayerEffectGenerator<Card>;
export type IOngoingPlayerEffectGenerator = IOngoingCardOrPlayerEffectGenerator<Player>;
export type IOngoingEffectGenerator = IOngoingCardEffectGenerator | IOngoingPlayerEffectGenerator;

export type IOngoingEffectFactory<TTarget> = IOngoingEffectProps<TTarget> & {
    ongoingEffect: any; // IOngoingEffectGenerator | IOngoingEffectGenerator[]
};

// ********************************************** INTERNAL TYPES **********************************************

interface IKeywordPropertiesBase {
    keyword: KeywordName;
}

interface INumericKeywordProperties extends IKeywordPropertiesBase {
    amount: number;
}

interface IBodyguardKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Bodyguard;
}

interface IChallangerKeywordProperties extends INumericKeywordProperties {
    keyword: KeywordName.Challanger;
}

interface IEvasiveKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Evasive;
}

interface IRecklessKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Reckless;
}

interface IResistKeywordProperties extends INumericKeywordProperties {
    keyword: KeywordName.Resist;
}

interface IRushKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Rush;
}

interface IShiftKeywordProperties extends IKeywordPropertiesBase {
    keyword: KeywordName.Shift;
}

interface ISingerKeywordProperties extends INumericKeywordProperties {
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

export type Zone =
  | DeckZone
  | DiscardZone
  | HandZone
  | InkwellZone
  | PlayZone;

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