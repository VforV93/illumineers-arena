import type { Card, CardConstructor, ICardState } from '../Card';
import { statePrimitive } from '../../state/state-decorators';
import { registerStateBase } from '../../state/class-decorators';

export interface ICardWithFreshInkProperty extends Card {
    get isFreshInk(): boolean;
    makeFreshInk(): void;
    dry(): void;
}

export interface IWithFreshInkState extends ICardState {
    freshInk: boolean | null;
}

/**
 * Mixin function that adds the `freshInk` property and corresponding methods to a base class.
 */
export function WithFreshInk<TBaseClass extends CardConstructor<TState>, TState extends ICardState>(BaseClass: TBaseClass) {
    @registerStateBase()
    class WithFreshInk extends (BaseClass as TBaseClass & CardConstructor<TState & IWithFreshInkState>) implements ICardWithFreshInkProperty {
        @statePrimitive() public accessor freshInk: boolean | null = null;

        // see Card constructor for list of expected args
        public constructor(...args: any[]) {
            super(...args);
            const [Player, cardData] = this.unpackConstructorArgs(...args);
        }

        public get isFreshInk(): boolean {
            return this.freshInk ?? false;
        }

        public makeFreshInk(): void {
            this.freshInk = true;
        }

        public dry(): void {
            this.freshInk = false;
        }

        public override hasFreshInk(): this is ICardWithFreshInkProperty {
            return true;
        }
    }

    return WithFreshInk;
}
