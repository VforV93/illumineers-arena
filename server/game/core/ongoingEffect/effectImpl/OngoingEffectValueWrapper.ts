import type { AbilityContext } from '../../ability/AbilityContext';
import type { FormatMessage } from '../../chat/GameChat';
import type Game from '../../Game';
import { GameObjectBase, type IGameObjectBaseState } from '../../GameObjectBase';
import { registerStateBase } from '../../state/class-decorators';

export interface IOngoingEffectValueWrapperState extends IGameObjectBaseState {}

@registerStateBase()
export class OngoingEffectValueWrapper<TValue> extends GameObjectBase<IOngoingEffectValueWrapperState> {
    private value: TValue;
    public context?: AbilityContext;
    public effectDescription?: FormatMessage;

    public constructor(game: Game, value: TValue, effectDescription?: FormatMessage | string) {
        super(game);
        // @ts-expect-error
        this.value = value == null ? true : value;

        if (typeof effectDescription === 'string') {
            this.effectDescription = { format: effectDescription, args: [] };
        } else {
            this.effectDescription = effectDescription;
        }
    }

    public setContext(context: AbilityContext): void {
        this.context = context;
    }

    public getValue(): TValue {
        return this.value;
    }

    // eslint-disable-next-line @typescript-eslint/no-empty-function
    public apply(target): void { }

    // eslint-disable-next-line @typescript-eslint/no-empty-function
    public unapply(target): void { }
}
