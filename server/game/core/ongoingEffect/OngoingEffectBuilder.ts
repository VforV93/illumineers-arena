import type { IOngoingCardEffectGenerator, IOngoingCardEffectProps } from '../../Interfaces';
import type { Card } from '../card/Card';
import type { EffectName } from '../Constants';
import type Game from '../Game';
import type { OngoingEffectValueWrapper } from './effectImpl/OngoingEffectValueWrapper';
import StaticOngoingEffectImpl from './effectImpl/StaticOngoingEffectImpl';
import { OngoingCardEffect } from './OngoingCardEffect';
import { is } from '../utils/TypeHelpers';
import type { CalculateOngoingEffect } from './effectImpl/DynamicOngoingEffectImpl';
import DynamicOngoingEffectImpl from './effectImpl/DynamicOngoingEffectImpl';


export const OngoingEffectBuilder = {
    card: {
        static: <TValue>(type: EffectName, value?: ((game: Game) => OngoingEffectValueWrapper<TValue>) | OngoingEffectValueWrapper<TValue> | TValue): IOngoingCardEffectGenerator => (game: Game, source: Card, props: IOngoingCardEffectProps) =>
            new OngoingCardEffect(game, source, props, new StaticOngoingEffectImpl(game, type, is.function(value) ? value(game) : value)),
        dynamic: <TValue>(type: EffectName, value: CalculateOngoingEffect<TValue>): IOngoingCardEffectGenerator => (game: Game, source: Card, props: IOngoingCardEffectProps) =>
            new OngoingCardEffect(game, source, props, new DynamicOngoingEffectImpl(game, type, value)),
    }
};