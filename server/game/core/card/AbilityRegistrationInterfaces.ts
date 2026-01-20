import type { IActionAbilityProps, ITriggeredAbilityBaseProps } from '../../Interfaces';
import type { Card } from './Card';
import type { IDecreaseCostAbilityProps } from './baseClasses/PlayableCard';
import type { IConstantAbilityRegistrar } from './propertyMixins/ConstantAbilityRegistration';
import type { IEffectAbilityRegistrar } from './propertyMixins/EffectAbilityRegistration';
import type { IPreEnterPlayAbilityRegistrar } from './propertyMixins/PreEnterPlayAbilityRegistration';
import type { ITriggeredAbilityRegistrar } from './propertyMixins/TriggeredAbilityRegistration';
import type { SongCard } from './SongCard';

export type IBasicAbilityRegistrar<T extends Card> =
  ITriggeredAbilityRegistrar<T> &
  IConstantAbilityRegistrar<T> &
  IEffectAbilityRegistrar<T> &
  IPreEnterPlayAbilityRegistrar<T>;

export type IInPlayCardAbilityRegistrar<T extends Card> = IBasicAbilityRegistrar<T> & {
    addDecreaseCostAbility(properties: IDecreaseCostAbilityProps): void;
    addWhenPlayedAbility(properties: ITriggeredAbilityBaseProps): void;
    addWhenDefeatedAbility(properties: ITriggeredAbilityBaseProps): void;
};

export type IActionCardAbilityRegistrar<T extends Card> = IBasicAbilityRegistrar<T> & {
    setActionAbility(properties: IActionAbilityProps<T>): void;
    addDecreaseCostAbility(properties: IDecreaseCostAbilityProps<T>): void;
};

export type ISongCardAbilityRegistrar = IActionCardAbilityRegistrar<SongCard>;
