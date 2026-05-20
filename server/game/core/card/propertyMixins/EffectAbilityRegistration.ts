import type { IEffectAbilityProps } from '../../../Interfaces';
import type { EffectAbility } from '../../ability/EffectAbility';
import type { Card, CardConstructor, ICardState } from '../Card';
import * as Contract from '../../utils/Contract';
import { registerStateBase } from '../../state/class-decorators';

export interface IEffectAbilityRegistrar<T extends Card> {
    addActionAbility(properties: IEffectAbilityProps<T>): EffectAbility;
    addGainedActionAbility(properties: IEffectAbilityProps<T>): string;
}

export interface ICardWithActionAbilities<T extends Card> {
    addGainedActionAbility(properties: IEffectAbilityProps<T>): string;
    removeGainedActionAbility(removeAbilityUuid: string): void;
}

/** Mixin function that adds the ability to register action abilities to a base card class. */
export function WithActionAbilities<TBaseClass extends CardConstructor<TState>, TState extends ICardState>(BaseClass: TBaseClass) {
    @registerStateBase()
    class WithActionAbilities extends BaseClass {
        protected addActionAbility(properties: IEffectAbilityProps<this>): EffectAbility {
            const ability = this.createEffectAbility(properties);
            this.effectAbilities = [...this.effectAbilities, ability];
            return ability;
        }

        public override canRegisterActionAbilities(): this is ICardWithActionAbilities<this> {
            return true;
        }

        protected override getAbilityRegistrar() {
            const registrar: IEffectAbilityRegistrar<this> = {
                addActionAbility: (properties: IEffectAbilityProps<this>) => this.addActionAbility(properties),
                addGainedActionAbility: (properties: IEffectAbilityProps<this>) => this.addGainedActionAbility(properties)
            };

            return {
                ...super.getAbilityRegistrar(),
                ...registrar
            };
        }

        // ******************************************** ABILITY STATE MANAGEMENT ********************************************
        /**
             * Adds a dynamically gained effect ability to the card. Used for "gain ability" effects.
             *
             * Duplicates of the same gained effect from duplicates of the same source card can be added,
             * but only one will be presented to the user as an available action.
             *
             * @returns The uuid of the created effect ability
        */
        public addGainedActionAbility(properties: IEffectAbilityProps): string {
            const addedAbility = this.createEffectAbility(properties);
            this.effectAbilities = [...this.effectAbilities, addedAbility];

            return addedAbility.uuid;
        }

        /** Removes a dynamically gained action ability */
        public removeGainedActionAbility(removeAbilityUuid: string): void {
            const updatedAbilityList = this.effectAbilities.filter((ability) => ability.uuid !== removeAbilityUuid);
            Contract.assertEqual(updatedAbilityList.length, this.effectAbilities.length - 1, `Expected to find one instance of gained action ability to remove but instead found ${this.effectAbilities.length - updatedAbilityList.length}`);

            this.effectAbilities = updatedAbilityList;
        }
    }

    return WithActionAbilities;
}