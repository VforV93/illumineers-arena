import { OngoingEffectValueWrapperBase } from './OngoingEffectValueWrapper';
import type { EffectName } from '../../Constants';
import type Game from '../../Game';
import { OngoingEffectImpl } from './OngoingEffectImpl';
import type { AbilityContext } from '../../ability/AbilityContext';
import { registerState } from '../../state/class-decorators';
import { stateRef } from '../../state/state-decorators';

@registerState({ copyMode: 'shallow', autoInitialize: false })
export default class StaticOngoingEffectImpl<TValue> extends OngoingEffectImpl<TValue> {
    @stateRef<OngoingEffectValueWrapperBase<TValue>>() private accessor _valueWrapper: OngoingEffectValueWrapperBase<TValue> | null = null;

    public get valueWrapper(): OngoingEffectValueWrapperBase<TValue> {
        return this._valueWrapper as OngoingEffectValueWrapperBase<TValue>;
    }

    public override get effectDescription() {
        return this.valueWrapper.effectDescription;
    }

    public constructor(game: Game, type: EffectName, value: OngoingEffectValueWrapperBase<TValue> | TValue) {
        super(game, type);

        if (value instanceof OngoingEffectValueWrapperBase) {
            this._valueWrapper = value;
        } else {
            this._valueWrapper = new OngoingEffectValueWrapperBase(this.game, value);
        }
    }

    public apply(effect, target) {
        target.addOngoingEffect(effect);
        this.valueWrapper.apply(target);
    }

    public unapply(effect, target) {
        target.removeOngoingEffect(effect);
        this.valueWrapper.unapply(target);
    }

    public getValue(target) {
        return this.valueWrapper.getValue();
    }

    public recalculate(target) {
        return false;
    }

    public override setContext(context: AbilityContext) {
        super.setContext(context);
        this.valueWrapper.setContext(context);
    }

    public override getDebugInfo() {
        return Object.assign(super.getDebugInfo(), { value: this.valueWrapper });
    }
}
