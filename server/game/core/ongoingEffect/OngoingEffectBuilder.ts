import type { IOngoingCardEffectGenerator, IOngoingCardEffectProps } from '../../Interfaces';
import type { Card } from '../card/Card';
import type { EffectName } from '../Constants';
import type Game from '../Game';
import type { OngoingEffectValueWrapper } from './effectImpl/OngoingEffectValueWrapper';
import StaticOngoingEffectImpl from './effectImpl/StaticOngoingEffectImpl';
import { OngoingCardEffect } from './OngoingCardEffect';


export const OngoingEffectBuilder = {
    card: {
        static: <TValue>(type: EffectName, value?: OngoingEffectValueWrapper<TValue> | TValue): IOngoingCardEffectGenerator => (game: Game, source: Card, props: IOngoingCardEffectProps) =>
            new OngoingCardEffect(game, source, props, new StaticOngoingEffectImpl(type, value)),
    }
};