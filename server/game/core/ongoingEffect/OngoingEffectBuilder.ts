import type { IOngoingCardEffectGenerator, IOngoingCardEffectProps, IOngoingPlayerEffectGenerator, IOngoingPlayerEffectProps } from '../../Interfaces';
import type { Card } from '../card/Card';
import type { EffectName } from '../Constants';
import type Game from '../Game';
import DetachedOngoingEffectImpl from './effectImpl/DetachedOngoingEffectImpl';
import type { CalculateOngoingEffect } from './effectImpl/DynamicOngoingEffectImpl';
import DynamicOngoingEffectImpl from './effectImpl/DynamicOngoingEffectImpl';
import type { OngoingEffectImpl } from './effectImpl/OngoingEffectImpl';
import { OngoingEffectValueWrapperBase } from './effectImpl/OngoingEffectValueWrapper';
import StaticOngoingEffectImpl from './effectImpl/StaticOngoingEffectImpl';
import { OngoingCardEffect } from './OngoingCardEffect';
import { OngoingPlayerEffect } from './OngoingPlayerEffect';

const ONGOING_EFFECT_THUNK_MARKER = Symbol('ongoingEffectThunk');

interface MarkedThunk<T> {
    (game: Game): T;
    [ONGOING_EFFECT_THUNK_MARKER]: true;
}

export function asThunk<TImpl extends OngoingEffectImpl<any> | OngoingEffectValueWrapperBase<any>>(
    fn: (game: Game) => TImpl
): MarkedThunk<TImpl> {
    (fn as any)[ONGOING_EFFECT_THUNK_MARKER] = true;
    return fn as MarkedThunk<TImpl>;
}

function isMarkedThunk(value: any): value is MarkedThunk<any> {
    return typeof value === 'function' && value[ONGOING_EFFECT_THUNK_MARKER] === true;
}

function resolveStaticImpl<TValue>(
    type: EffectName,
    value: OngoingEffectValueWrapperBase<TValue> | TValue | MarkedThunk<OngoingEffectImpl<TValue> | OngoingEffectValueWrapperBase<TValue>> | undefined,
    game: Game
): OngoingEffectImpl<TValue> {
    if (isMarkedThunk(value)) {
        const result = value(game);
        if (result instanceof OngoingEffectValueWrapperBase) {
            return new StaticOngoingEffectImpl(game, type, result);
        }
        return result as OngoingEffectImpl<TValue>;
    }
    return new StaticOngoingEffectImpl(game, type, value as TValue);
}

export const OngoingEffectBuilder = {
    card: {
        static: <TValue>(type: EffectName, value?: OngoingEffectValueWrapperBase<TValue> | TValue | MarkedThunk<OngoingEffectImpl<TValue> | OngoingEffectValueWrapperBase<TValue>>): IOngoingCardEffectGenerator => (game: Game, source: Card, props: IOngoingCardEffectProps) => {
            const impl = resolveStaticImpl(type, value, game);
            return new OngoingCardEffect(game, source, props, impl);
        },
        dynamic: <TValue>(type: EffectName, value: CalculateOngoingEffect<TValue>): IOngoingCardEffectGenerator => (game: Game, source: Card, props: IOngoingCardEffectProps) =>
            new OngoingCardEffect(game, source, props, new DynamicOngoingEffectImpl(game, type, value)),
    },
    player: {
        static: <TValue>(type: EffectName, value?: OngoingEffectValueWrapperBase<TValue> | TValue | MarkedThunk<OngoingEffectImpl<TValue> | OngoingEffectValueWrapperBase<TValue>>): IOngoingPlayerEffectGenerator => (game: Game, source: Card, props: IOngoingPlayerEffectProps) => {
            const impl = resolveStaticImpl(type, value, game);
            return new OngoingPlayerEffect(game, source, props, impl);
        },
        detached: (type: EffectName, value): IOngoingPlayerEffectGenerator => (game: Game, source: Card, props: IOngoingPlayerEffectProps) =>
            new OngoingPlayerEffect(game, source, props, new DetachedOngoingEffectImpl(game, type, value.apply, value.unapply)),
    }
};