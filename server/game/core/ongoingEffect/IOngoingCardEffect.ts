import type { AbilityContext } from '../ability/AbilityContext';
import type { Duration, EffectName } from '../Constants';
import type { GameObject } from '../GameObject';

// TODO: this is being used to cheat around needing type information for 'value' from the OngoingEffect* classes.
// ideally we would have type information for the possible types of effect values, but every situation is using a different type
// so it will be a big effort to categorize them and set up machinery for separating them out
export interface IOngoingCardEffect {
    type: EffectName;

    /** Optional now: concrete OngoingEffectImpl subclasses don't expose `value` directly. */
    value?: any;
    getValue: <T = any>(obj: GameObject) => T;

    /** Optional to align with OngoingEffectImpl's `context?` field. */
    context?: AbilityContext;
    duration?: Duration;
}