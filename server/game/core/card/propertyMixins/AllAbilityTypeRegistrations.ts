import type { PlayableCardConstructor } from '../baseClasses/PlayableCard';
import { WithConstantAbilities } from './ConstantAbilityRegistration';
import { WithActionAbilities } from './EffectAbilityRegistration';
import { WithPreEnterPlayAbilities } from './PreEnterPlayAbilityRegistration';
import { WithTriggeredAbilities } from './TriggeredAbilityRegistration';

/** Mixin function that adds the ability to register action abilities to a base card class. */
export function WithAllAbilityTypes<TBaseClass extends PlayableCardConstructor>(BaseClass: TBaseClass) {
    return WithPreEnterPlayAbilities(WithConstantAbilities(WithTriggeredAbilities(WithActionAbilities(BaseClass))));
}
