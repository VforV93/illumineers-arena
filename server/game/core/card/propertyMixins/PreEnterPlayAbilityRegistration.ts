import type { IActionAbilityProps } from '../../../Interfaces';
import type PreEnterPlayAbility from '../../ability/PreEnterPlayAbility';
import type { Card } from '../Card';
import type { IPlayableCardState, PlayableCardConstructor } from '../baseClasses/PlayableCard';
import { registerStateBase } from '../../state/class-decorators';

export interface IPreEnterPlayAbilityRegistrar<T extends Card> {
    addPreEnterPlayAbility(properties: IActionAbilityProps<T>): PreEnterPlayAbility;
}

export interface ICardWithPreEnterPlayAbilities {
    getPreEnterPlayAbilities(): PreEnterPlayAbility[];
}

/** Mixin function that adds the ability to register pre-enter play abilities to a base card class. */
export function WithPreEnterPlayAbilities<TBaseClass extends PlayableCardConstructor<TState>, TState extends IPlayableCardState>(BaseClass: TBaseClass) {
    @registerStateBase()
    class WithPreEnterPlayAbilities extends BaseClass {
        public getPreEnterPlayAbilities(): PreEnterPlayAbility[] {
            return this.preEnterPlayAbilities;
        }

        protected addPreEnterPlayAbility(properties: IActionAbilityProps<this>): PreEnterPlayAbility {
            const ability = this.createPreEnterPlayAbility(properties);
            this.preEnterPlayAbilities.push(ability);
            return ability;
        }

        public override canRegisterPreEnterPlayAbilities(): this is ICardWithPreEnterPlayAbilities {
            return true;
        }

        protected override getAbilityRegistrar() {
            const registrar: IPreEnterPlayAbilityRegistrar<this> = {
                addPreEnterPlayAbility: (properties: IActionAbilityProps<this>) => this.addPreEnterPlayAbility(properties)
            };

            return {
                ...super.getAbilityRegistrar(),
                ...registrar
            };
        }
    }

    return WithPreEnterPlayAbilities;
}
