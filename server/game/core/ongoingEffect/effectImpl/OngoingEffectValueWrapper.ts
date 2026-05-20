import type { AbilityContext } from '../../ability/AbilityContext';
import type { FormatMessage } from '../../chat/GameChat';
import type Game from '../../Game';
import { GameObjectBase } from '../../GameObjectBase';
import { registerState, registerStateBase } from '../../state/class-decorators';
import type { GainAbility } from './GainAbility';


@registerStateBase()
export class OngoingEffectValueWrapperBase<TValue> extends GameObjectBase {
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

    public override getGameObjectName() {
        return 'OngoingEffectValueWrapper';
    }

    public isGainAbility(): this is GainAbility {
        return false;
    }
}

@registerState({ copyMode: 'shallow', autoInitialize: false })
export class OngoingEffectValueWrapper<TValue> extends OngoingEffectValueWrapperBase<TValue> {
    public override getGameObjectName() {
        return 'OngoingEffectValueWrapper';
    }
}
