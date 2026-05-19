import type { AbilityContext } from '../../ability/AbilityContext';
import type { FormatMessage } from '../../chat/GameChat';
import type { Duration, EffectName } from '../../Constants';
import type Game from '../../Game';
import { GameObjectBase, type IGameObjectBaseState } from '../../GameObjectBase';
import { registerStateBase } from '../../state/class-decorators';

export interface IOngoingEffectImplState extends IGameObjectBaseState {}

@registerStateBase()
export abstract class OngoingEffectImpl<TValue> extends GameObjectBase<IOngoingEffectImplState> {
    public duration?: Duration = null;
    public isConditional = false;
    protected context?: AbilityContext = null;

    public constructor(game: Game, public readonly type: EffectName) {
        super(game);
    }

    public get effectDescription(): FormatMessage | undefined {
        return undefined;
    }

    // TODO: add type union in constants.ts for ability targets (player or card, anything else?)
    public abstract getValue(target?): TValue;
    public abstract apply(target): void;
    public abstract unapply(target): void;
    public abstract recalculate(target): boolean;

    public setContext(context: AbilityContext): void {
        this.context = context;
    }

    public getDebugInfo() {
        return {
            type: this.type
        };
    }
}
