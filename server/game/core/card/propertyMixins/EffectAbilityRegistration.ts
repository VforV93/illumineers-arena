import type { IEffectAbilityProps } from '../../../Interfaces';


export interface ICardWithActionAbilities {
    addGainedActionAbility(properties: IEffectAbilityProps): string;
    removeGainedActionAbility(removeAbilityUuid: string): void;
}