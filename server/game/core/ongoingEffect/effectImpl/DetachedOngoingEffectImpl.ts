import type { AbilityContext } from '../../ability/AbilityContext';
import type { EffectName } from '../../Constants';
import type Game from '../../Game';
import { OngoingEffectImpl } from './OngoingEffectImpl';
import { registerState } from '../../state/class-decorators';

@registerState({ copyMode: 'shallow', autoInitialize: false })
export default class DetachedOngoingEffectImpl<TValue> extends OngoingEffectImpl<TValue> {
    private detachedState: Record<string, any> = {};

    public constructor(game: Game, type: EffectName,
        public applyFunc,
        public unapplyFunc
    ) {
        super(game, type);
        this.applyFunc = applyFunc;
        this.unapplyFunc = unapplyFunc;
    }

    public apply(_effect, target: any) {
        this.detachedState[target.uuid] = this.applyFunc(target, this.context, this.detachedState[target.uuid]);
    }

    public unapply(_effect, target: any) {
        this.detachedState[target.uuid] = this.unapplyFunc(target, this.context, this.detachedState[target.uuid]);
        if (this.detachedState[target.uuid] === undefined) {
            // eslint-disable-next-line @typescript-eslint/no-dynamic-delete
            delete this.detachedState[target.uuid];
        }
    }

    public getValue(target: any) {
        return null;
    }

    public recalculate(target: any): boolean {
        return false;
    }

    public override setContext(context: AbilityContext) {
        super.setContext(context);
        for (const detachedStateEntry of Object.values(this.detachedState)) {
            if (detachedStateEntry.context) {
                detachedStateEntry.context = context;
            }
        }
    }
}
