import type { Duration } from '../Constants';
import type { IConstantAbilityProps } from '../../Interfaces';
import type { OngoingEffect } from './OngoingEffect';

// Implementing class: ConstantAbility (this file kept as the public type contract).
export interface IConstantAbility extends IConstantAbilityProps {
    duration: Duration;
    registeredEffects?: OngoingEffect<any>[];
}
