import type { AbilityContext } from '../core/ability/AbilityContext';
import type { IFrameworkDefeatCardProperties } from './FrameworkDefeatCardSystem';
import { FrameworkDefeatCardSystem } from './FrameworkDefeatCardSystem';
import type { IMoveToLocationProperties } from './MoveToLocationSystem';
import { MoveToLocationSystem } from './MoveToLocationSystem';
import type IPutIntoPlayShiftProperties from './PutIntoPlayShiftSystem';
import { PutIntoPlayShiftSystem } from './PutIntoPlayShiftSystem';
import type { IPutIntoPlayProperties } from './PutIntoPlaySystem';
import { PutIntoPlaySystem } from './PutIntoPlaySystem';
import type { IReadySystemProperties } from './ReadySystem';
import { ReadySystem } from './ReadySystem';
import type { ICardRoundLastingEffectProperties } from './CardTurnLastEffectSystem';
import { CardTurnLastingEffectSystem } from './CardTurnLastEffectSystem';
import type { ISelectCardProperties } from './SelectCardSystem';
import { SelectCardSystem } from './SelectCardSystem';


type PropsFactory<Props, TContext extends AbilityContext = AbilityContext> = Props | ((context: TContext) => Props);

// allow block comments without spaces so we can have compact jsdoc descriptions in this file
/* eslint @stylistic/lines-around-comment: off */


export function frameworkDefeat<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IFrameworkDefeatCardProperties, TContext>) {
    return new FrameworkDefeatCardSystem<TContext>(propertyFactory);
}

// /**
//  * default status = ordinary
//  */
export function putIntoPlay<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IPutIntoPlayProperties, TContext> = {}) {
    return new PutIntoPlaySystem<TContext>(propertyFactory);
}

export function putIntoPlayShift<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IPutIntoPlayShiftProperties, TContext> = {}) {
    return new PutIntoPlayShiftSystem<TContext>(propertyFactory);
}

export function moveToLocation<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IMoveToLocationProperties, TContext> = {}) {
    return new MoveToLocationSystem<TContext>(propertyFactory);
}

// export function opponentPutIntoPlay(propertyFactory: PropsFactory<OpponentPutIntoPlayProperties> = {}) {
//     return new OpponentPutIntoPlayAction(propertyFactory, false);
// }
export function ready<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<IReadySystemProperties, TContext> = {}) {
    return new ReadySystem<TContext>(propertyFactory);
}

export function selectCard<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<ISelectCardProperties<TContext>, TContext>) {
    return new SelectCardSystem<TContext>(propertyFactory);
}

export function forThisTurnCardEffect<TContext extends AbilityContext = AbilityContext>(propertyFactory: PropsFactory<ICardRoundLastingEffectProperties, TContext>) {
    return new CardTurnLastingEffectSystem<TContext>(propertyFactory);
}

