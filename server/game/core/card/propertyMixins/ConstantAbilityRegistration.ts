import type { IConstantAbilityProps } from '../../../Interfaces';
import { WildcardZoneName } from '../../Constants';
import type { IConstantAbility } from '../../ongoingEffect/IConstantAbility';
import type { Card, CardConstructor, ICardState } from '../Card';
import * as Contract from '../../utils/Contract';
import type { ConstantAbility } from '../../ongoingEffect/ConstantAbility';
import { registerStateBase } from '../../state/class-decorators';

export interface IConstantAbilityRegistrar<T extends Card> {
    addConstantAbility(properties: IConstantAbilityProps<T>): IConstantAbility;
    addGainedConstantAbility(properties: IConstantAbilityProps<T>): string;
}

export interface ICardWithConstantAbilities<T extends Card> {
    addGainedConstantAbility(properties: IConstantAbilityProps<T>): string;
    removeGainedConstantAbility(removeAbilityUuid: string): void;
}

/** Mixin function that adds the ability to register constant abilities to a base card class. */
export function WithConstantAbilities<TBaseClass extends CardConstructor<TState>, TState extends ICardState>(BaseClass: TBaseClass) {
    @registerStateBase()
    class WithConstantAbilities extends BaseClass {
        protected addConstantAbility(properties: IConstantAbilityProps<this>): IConstantAbility {
            const ability = this.createConstantAbility(properties);
            // This check is necessary to make sure on-play cost-reduction effects are registered
            if (ability.sourceZoneFilter === WildcardZoneName.Any) {
                ability.registeredEffects = this.addEffectToEngine(ability.buildEffectFactoryProps());
            }
            // @stateRefArray requires assignment (not mutation) to update the underlying state
            this.constantAbilities = [...this.constantAbilities, ability];
            return ability;
        }

        public override canRegisterConstantAbilities(): this is ICardWithConstantAbilities<this> {
            return true;
        }

        protected override getAbilityRegistrar() {
            const registrar: IConstantAbilityRegistrar<this> = {
                addConstantAbility: (properties: IConstantAbilityProps<this>) => this.addConstantAbility(properties),
                addGainedConstantAbility: (properties: IConstantAbilityProps<this>) => this.addGainedConstantAbility(properties)
            };

            return {
                ...super.getAbilityRegistrar(),
                ...registrar
            };
        }

        // ******************************************** ABILITY STATE MANAGEMENT ********************************************
        /**
             * Adds a dynamically gained constant ability to the card and immediately registers its triggers. Used for "gain ability" effects.
             *
             * @returns The uuid of the created triggered ability
             */
        public addGainedConstantAbility(properties: IConstantAbilityProps<this>): string {
            const addedAbility = this.createConstantAbility(properties);
            // @stateRefArray requires assignment (not mutation) to update the underlying state
            this.constantAbilities = [...this.constantAbilities, addedAbility];
            addedAbility.registeredEffects = this.addEffectToEngine(addedAbility.buildEffectFactoryProps());

            return addedAbility.uuid;
        }

        /** Removes a dynamically gained constant ability and unregisters its effects */
        public removeGainedConstantAbility(removeAbilityUuid: string): void {
            this.removeConstantAbility(removeAbilityUuid, false);
        }

        /** Removes a dynamically gained constant ability and unregisters its effects */
        public removeConstantAbility(removeAbilityUuid: string, printedAbility: boolean): void {
            let abilityToRemove: ConstantAbility = null;
            const remainingAbilities: ConstantAbility[] = [];

            for (const constantAbility of this.constantAbilities) {
                if (constantAbility.uuid === removeAbilityUuid && constantAbility.printedAbility === printedAbility) {
                    if (abilityToRemove) {
                        Contract.fail(`Expected to find one instance of gained ability '${abilityToRemove.abilityIdentifier}' on card ${this.internalName} to remove but instead found multiple`);
                    }

                    abilityToRemove = constantAbility;
                } else {
                    remainingAbilities.push(constantAbility);
                }
            }

            if (abilityToRemove == null) {
                Contract.fail(`Did not find any instance of target gained ability to remove on card ${this.internalName}`);
            }

            this.constantAbilities = remainingAbilities;

            this.removeEffectFromEngine(abilityToRemove.registeredEffects);
            abilityToRemove.registeredEffects = [];
        }
    }

    return WithConstantAbilities;
}
