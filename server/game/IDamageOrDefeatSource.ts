import type { Attack } from './core/attack/Attack';
import type { Card } from './core/card/Card';
import type { ICharacterCard } from './core/card/propertyMixins/CharacterProperties';
import type { DamageCounterType } from './core/Constants';
import type { Player } from './core/Player';

// allow block comments without spaces so we can have compact jsdoc descriptions in this file
/* eslint @stylistic/lines-around-comment: off */

// ********************************************** EXPORTED TYPES **********************************************
export type IDamageSource = IDamagedOrDefeatedByAttack | IDamagedOrDefeatedByAbility;  // TODO: rename to `...OrBanishedByChallenge`
export type IDefeatSource = IDamagedOrDefeatedByAttack | IDamagedOrDefeatedByAbility | IDefeatedByUniqueRule | IDefeatedByFramework;

export enum DamageSourceType {
    Ability = 'ability',
    Attack = 'attack'
}

export enum DefeatSourceType {
    Ability = 'ability',
    Attack = 'attack',
    NonCombatDamage = 'nonCombatDamage',
    FrameworkEffect = 'frameworkEffect',
    UniqueRule = 'uniqueRule'
}

export enum ExertSourceType {
    Cost = 'cost',
    Ability = 'ability'
}

export interface IDamagedOrDefeatedByAttack extends IDamageOrDefeatSourceBase {
    type: DamageSourceType.Attack | DefeatSourceType.Attack | DamageCounterType.Add | DamageCounterType.Move;
    attack: Attack;
    damageDealtBy: ICharacterCard[];
    isOverwhelmDamage: boolean;
    event: any;
}

export interface IDamagedOrDefeatedByAbility extends IDamageOrDefeatSourceBase {
    type: DamageSourceType.Ability | DefeatSourceType.Ability | DefeatSourceType.NonCombatDamage | DamageCounterType.Add | DamageCounterType.Move;
    card: Card;
    // TODO: We should eventually make this non-optional when we can update all the
    //       existing code and guarantee that it's always set.
    /* The player controlling the card that caused the damage */
    controller?: Player;
    event: any;
}

export interface IDefeatedByUniqueRule extends IDamageOrDefeatSourceBase {
    type: DefeatSourceType.UniqueRule;
}

export interface IDefeatedByFramework extends IDamageOrDefeatSourceBase {
    type: DefeatSourceType.FrameworkEffect;
}

export interface IExertSource {
    player: Player;
    type: ExertSourceType;
}

// ********************************************** INTERNAL TYPES **********************************************
interface IDamageOrDefeatSourceBase {
    /** The player that owns the effect causing the defeat / damage to this unit */
    player: Player;
    type: DamageSourceType | DefeatSourceType | DamageCounterType;
}
