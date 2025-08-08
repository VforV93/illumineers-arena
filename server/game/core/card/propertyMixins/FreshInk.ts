import type { Card, CardConstructor, ICardState } from '../Card';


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
    return class WithFreshInk extends (BaseClass as TBaseClass & CardConstructor<TState & IWithFreshInkState>) implements ICardWithFreshInkProperty {
        // see Card constructor for list of expected args
        public constructor(...args: any[]) {
            super(...args);
            const [Player, cardData] = this.unpackConstructorArgs(...args);

            this.state.freshInk = null;
        }

        public get isFreshInk(): boolean {
            return this.state.freshInk ?? false;
        }

        public makeFreshInk(): void {
            this.state.freshInk = true;
        }

        public dry(): void {
            this.state.freshInk = false;
        }

        public override hasFreshInk(): this is ICardWithFreshInkProperty {
            return true;
        }
    };
}
