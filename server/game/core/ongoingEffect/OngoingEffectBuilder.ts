import type { IOngoingCardEffectGenerator, IOngoingCardEffectProps, IOngoingPlayerEffectGenerator, IOngoingPlayerEffectProps } from '../../Interfaces';
import type { Card } from '../card/Card';
import type { EffectName } from '../Constants';
import type Game from '../Game';
import DetachedOngoingEffectImpl from './effectImpl/DetachedOngoingEffectImpl';
import type { CalculateOngoingEffect } from './effectImpl/DynamicOngoingEffectImpl';
import DynamicOngoingEffectImpl from './effectImpl/DynamicOngoingEffectImpl';
import type { OngoingEffectValueWrapper } from './effectImpl/OngoingEffectValueWrapper';
import StaticOngoingEffectImpl from './effectImpl/StaticOngoingEffectImpl';
import { OngoingCardEffect } from './OngoingCardEffect';
import { OngoingPlayerEffect } from './OngoingPlayerEffect';


export const OngoingEffectBuilder = {
    card: {
        static: <TValue>(type: EffectName, value?: OngoingEffectValueWrapper<TValue> | TValue): IOngoingCardEffectGenerator => (game: Game, source: Card, props: IOngoingCardEffectProps) =>
            new OngoingCardEffect(game, source, props, new StaticOngoingEffectImpl(type, value)),
        dynamic: <TValue>(type: EffectName, value: CalculateOngoingEffect<TValue>): IOngoingCardEffectGenerator => (game: Game, source: Card, props: IOngoingCardEffectProps) =>
            new OngoingCardEffect(game, source, props, new DynamicOngoingEffectImpl(type, value)),
    },
    player: {
        static: <TValue>(type: EffectName, value?: OngoingEffectValueWrapper<TValue> | TValue): IOngoingPlayerEffectGenerator => (game: Game, source: Card, props: IOngoingPlayerEffectProps) =>
            new OngoingPlayerEffect(game, source, props, new StaticOngoingEffectImpl(type, value)),
        detached: (type: EffectName, value): IOngoingPlayerEffectGenerator => (game: Game, source: Card, props: IOngoingPlayerEffectProps) =>
            new OngoingPlayerEffect(game, source, props, new DetachedOngoingEffectImpl(type, value.apply, value.unapply)),
    }
};