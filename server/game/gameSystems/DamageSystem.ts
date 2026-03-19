import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import { AbilityRestriction, CardType, DamageType, EventName, GameStateChangeRequired, KeywordName } from '../core/Constants';
import * as EnumHelpers from '../core/utils/EnumHelpers';
import * as Helpers from '../core/utils/Helpers';
import { CardTargetSystem, type ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import * as Contract from '../core/utils/Contract';
import type { Attack } from '../core/attack/Attack';
import type { IDamagedOrDefeatedByAbility, IDamagedOrDefeatedByAttack } from '../IDamageOrDefeatSource';
import { DamageSourceType } from '../IDamageOrDefeatSource';
import type { ICharacterCard } from '../core/card/propertyMixins/CharacterProperties';
import type { MsgArg } from '../core/chat/GameChat';

export interface IDamagePropertiesBase extends ICardTargetSystemProperties {
    type: DamageType;
}

export interface ICombatDamageProperties extends IDamagePropertiesBase {
    type: DamageType.Challenge;
    amount: number;

    /** The attack that is the source of the damage */
    sourceAttack: Attack;

    /** The source of the damage, if different from the attacker / defender card (e.g. Maul1 unit ability) */
    source?: Card;
}

/** Resolved numeric damage from an ability amount function (some call sites return `{ amount: n }`). */
export type AbilityDamageAmountFnResult = number | { amount: number };
export type AbilityDamageAmountCardFn = (card: ICharacterCard) => AbilityDamageAmountFnResult;
export type AbilityDamageAmountContextFn<TContext extends AbilityContext = AbilityContext> = (context: TContext, card: Card) => AbilityDamageAmountFnResult;

export interface IContextualAbilityDamageAmount<TContext extends AbilityContext = AbilityContext> {
    mode: 'withContext';
    amountFn: AbilityDamageAmountContextFn<TContext>;
}

export function contextualAbilityDamageAmount<TContext extends AbilityContext = AbilityContext>(
    amountFn: AbilityDamageAmountContextFn<TContext>
): IContextualAbilityDamageAmount<TContext> {
    return {
        mode: 'withContext',
        amountFn
    };
}

/** Used for when an ability is directly dealing damage to a target (most common case for card implementations) */
export interface IAbilityDamageProperties extends IDamagePropertiesBase {
    type: DamageType.Ability;

    /** Use `(card) => ...` for target-dependent amounts, or `contextualAbilityDamageAmount((context, card) => ...)` for context-dependent amounts. */
    amount: number | AbilityDamageAmountCardFn | IContextualAbilityDamageAmount;

    /** The source of the damage, if different from the card that triggered the ability */
    source?: Card;

    /** Whether this damage is indirect damage or not */
    isIndirect?: boolean;

    isUnpreventable?: boolean;
}

/** Used for abilities that use the excess damage from another instance of damage (currently just Blizzard Assault AT-AT) */
// export interface IExcessDamageProperties extends IDamagePropertiesBase {
//     type: DamageType.Excess;
//     sourceEventForExcessDamage: any;
// }

/** Used for "standard" Overwhelm when the event will be using the excess damage from a resolved attack damage event */
// export interface IExcessDamageOverwhelmProperties extends IDamagePropertiesBase {
//     type: DamageType.Overwhelm;
//     sourceAttack: Attack;

//     /**
//      * Combat damage event that this Overwhelm damage is contingent on
//      */
//     contingentSourceEvent: any;
// }

/** Used for the situation when the defender is defeated before the attack damage step so all damage becomes Overwhelm damage */
// export interface IFullOverwhelmDamageProperties extends IDamagePropertiesBase {
//     type: DamageType.Overwhelm;
//     sourceAttack: Attack;
//     amount: number;
// }

// type IOverwhelmDamageProperties = IExcessDamageOverwhelmProperties | IFullOverwhelmDamageProperties;

export type IDamageProperties =
  | ICombatDamageProperties
  | IAbilityDamageProperties;
  // | IExcessDamageProperties
  // | IOverwhelmDamageProperties;

// TODO: for this and the heal system, need to figure out how to handle the situation where 0 damage
// is dealt / healed. Since the card is technically still a legal target but no damage was technically
// dealt / healed per the rules (SWU 8.31.3)
export class DamageSystem<TContext extends AbilityContext = AbilityContext, TProperties extends IDamageProperties = IAbilityDamageProperties> extends CardTargetSystem<TContext, TProperties> {
    public override readonly name: string = 'damage';
    public override readonly eventName = EventName.OnDamageDealt;

    protected override readonly targetTypeFilter = [CardType.Character, CardType.Location];

    protected override defaultProperties: IAbilityDamageProperties = {
        amount: null,
        type: DamageType.Ability,
        isIndirect: false,
        isUnpreventable: false
    };

    public eventHandler(event): void {
        const eventDamageAmount = this.getDamageAmountFromEvent(event);

        event.damageDealt = event.card.addDamage(eventDamageAmount, event.damageSource);

        // excess damage can be "used up" by effects such as Overwhelm, making it unavailable for other effects such Blizzard Assault AT-AT
        // see unofficial dev ruling at https://nexus.cascadegames.com/resources/Rules_Clarifications/
        if (event.sourceEventForExcessDamage) {
            event.sourceEventForExcessDamage.availableExcessDamage = 0;
        }

        event.availableExcessDamage = eventDamageAmount - event.damageDealt;
    }

    private getDamageAmountFromEvent(event: any): number {
        if (event.amount != null) {
            return Math.max(0, event.amount - (event.resistAmount || 0));
        }

        Contract.assertHasProperty(event, 'sourceEventForExcessDamage', 'Damage event does not have damage amount or source event to get excess damage amount from');
        Contract.assertHasProperty(event.sourceEventForExcessDamage, 'availableExcessDamage', 'Damage event is missing excess damage amount');

        return event.sourceEventForExcessDamage.availableExcessDamage;
    }

    private normalizeAbilityAmountRaw(raw: AbilityDamageAmountFnResult): number {
        return typeof raw === 'object' && raw !== null && 'amount' in raw ? raw.amount : Number(raw);
    }

    private isContextualAbilityDamageAmount(
        value: IAbilityDamageProperties['amount']
    ): value is IContextualAbilityDamageAmount<TContext> {
        return typeof value === 'object' && value !== null && value.mode === 'withContext' && typeof value.amountFn === 'function';
    }

    private invokeAbilityAmountFunction(
        amountFn: AbilityDamageAmountCardFn | IContextualAbilityDamageAmount<TContext>,
        context: TContext,
        card: Card
    ): number {
        const raw = this.isContextualAbilityDamageAmount(amountFn)
            ? amountFn.amountFn(context, card)
            : amountFn(card as ICharacterCard);
        return this.normalizeAbilityAmountRaw(raw);
    }

    public override canAffectInternal(card: Card, context: TContext, additionalProperties: Partial<TProperties> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        const properties = this.generatePropertiesFromContext(context);
        // if (
        //     properties.type === DamageType.Overwhelm && 'contingentSourceEvent' in properties &&
        //     properties.contingentSourceEvent.availableExcessDamage === 0
        // ) {
        //     return false;
        // }

        if (!EnumHelpers.isAttackableZone(card.zoneName)) {
            return false;
        }

        // check cases where a game state change is required
        if (properties.isCost || mustChangeGameState !== GameStateChangeRequired.None) {
            if (
                card.hasRestriction(AbilityRestriction.ReceiveDamage, context) &&
                (properties.type !== DamageType.Ability || !properties.isIndirect && !properties.isUnpreventable)
            ) {
                return false;
            }

            if ('amount' in properties) {
                if (typeof properties.amount === 'function') {
                    Contract.assertTrue(card.isCharacter());
                    const amountFn = properties.amount as AbilityDamageAmountCardFn;
                    const amountValue = this.invokeAbilityAmountFunction(amountFn, context, card);
                    if (amountValue === 0) {
                        return false;
                    }
                }

                if (this.isContextualAbilityDamageAmount(properties.amount)) {
                    Contract.assertTrue(card.isCharacter());
                    const amountFn = properties.amount as IContextualAbilityDamageAmount<TContext>;
                    const amountValue = this.invokeAbilityAmountFunction(amountFn, context, card);
                    if (amountValue === 0) {
                        return false;
                    }
                }

                if (typeof properties.amount === 'number' && properties.amount === 0) {
                    return false;
                }
            }

            // if ('sourceEventForExcessDamage' in properties && properties.sourceEventForExcessDamage.availableExcessDamage === 0) {
            //     return false;
            // }
        }

        return super.canAffectInternal(card, context);
    }

    protected override addPropertiesToEvent(event, card: Card, context: TContext, additionalProperties: Partial<TProperties>) {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        super.addPropertiesToEvent(event, card, context, additionalProperties);

        event.type = properties.type;

        switch (properties.type) {
            case DamageType.Challenge:
                this.addAttackDamagePropertiesToEvent(event, card, context, properties);
                break;
            case DamageType.Ability:
                this.addAbilityDamagePropertiesToEvent(event, card, context, properties);
                break;
            // case DamageType.Excess:
            //     this.addExcessDamagePropertiesToEvent(event, card, context, properties);
            //     break;
            // case DamageType.Overwhelm:
            //     this.addOverwhelmDamagePropertiesToEvent(event, card, context, properties);
            //     break;
            default:
                Contract.fail(`Unexpected damage type: ${properties['type']}`);
        }

        Contract.assertTrue(card.canBeDamaged());

        const damageAmount = this.getDamageAmountFromEvent(event);
        event.availableExcessDamage = damageAmount - Math.min(damageAmount, card.remainingHp);

        // Check if the damage will defeat the card, this can be used by abilities (e.g. Tarfful) to determine if the card will be defeated or not
        event.willDefeat = damageAmount >= card.remainingHp;
    }

    private addAttackDamagePropertiesToEvent(event: any, card: Card, context: TContext, properties: ICombatDamageProperties): void {
        Contract.assertNotNullLike(card);

        let damageDealtBy: ICharacterCard[];

        if (properties.source) {
            const sourceArray = Helpers.asArray(properties.source);
            Contract.assertTrue(sourceArray.every((source) => source.isCharacter()));
            damageDealtBy = sourceArray;
        } else if (event.isOverwhelmDamage) {
            damageDealtBy = [properties.sourceAttack.attacker];
        } else {
            if (card === properties.sourceAttack.attacker) {
                Contract.assertTrue(properties.sourceAttack.getAllTargets().some((target) => target.isCharacter()));
                damageDealtBy = properties.sourceAttack.getAllTargets().filter((target) => target.isCharacter()) as ICharacterCard[];
            } else if (properties.sourceAttack.getAllTargets().some((target) => target === card)) {
                damageDealtBy = [properties.sourceAttack.attacker];
            } else {
                Contract.fail(`Combat damage is being dealt to card ${card.internalName} but it is not involved in the attack`);
            }
        }

        const attackDamageSource: IDamagedOrDefeatedByAttack = {
            type: DamageSourceType.Attack,
            attack: properties.sourceAttack,
            player: context.player,
            damageDealtBy,
            isOverwhelmDamage: false,
            event
        };
        const resistAmount = this.getResistAmount(card);
        event.damageSource = attackDamageSource;
        event.amount = properties.amount;
        event.resistAmount = resistAmount;
    }

    // private addOverwhelmDamagePropertiesToEvent(event: any, card: Card, context: TContext, properties: IOverwhelmDamageProperties): void {
    //     Contract.assertTrue(card.isBase(), `Attempting to target non-base card ${card.internalName} with Overwhelm damage`);

    //     if ('amount' in properties && properties.amount != null) {
    //         event.amount = properties.amount;
    //     } else if ('contingentSourceEvent' in properties && properties.contingentSourceEvent != null) {
    //         event.sourceEventForExcessDamage = properties.contingentSourceEvent;
    //     } else {
    //         Contract.fail('Unexpected Overwhelm damage properties');
    //     }

    //     const overwhelmDamageSource: IDamagedOrDefeatedByAttack = {
    //         type: DamageSourceType.Attack,
    //         attack: properties.sourceAttack,
    //         player: context.player,
    //         damageDealtBy: [properties.sourceAttack.attacker],
    //         isOverwhelmDamage: true,
    //         event
    //     };

    //     event.damageSource = overwhelmDamageSource;
    // }

    // private addExcessDamagePropertiesToEvent(event: any, card: Card, context: TContext, properties: IExcessDamageProperties): void {
    //     const excessDamageSource: IDamagedOrDefeatedByAbility = {
    //         type: DamageSourceType.Ability,
    //         player: context.player,
    //         card: context.source,
    //         event
    //     };

    //     event.damageSource = excessDamageSource;
    //     event.sourceEventForExcessDamage = properties.sourceEventForExcessDamage;
    // }

    private addAbilityDamagePropertiesToEvent(event: any, card: Card, context: TContext, properties: IAbilityDamageProperties): void {
        const abilityDamageSource: IDamagedOrDefeatedByAbility = {
            type: DamageSourceType.Ability,
            player: properties.source?.controller ?? context.player,
            card: properties.source ?? context.source,
            event
        };

        if (context.isTriggered() && context.event.name === EventName.OnCardBanished) {
            // For the case where a stolen card is defeated, the card.controller has already reverted back
            // to the card's owner. We need to use the last known information to get the correct controller
            // for damage attribution (e.g. for Jango's ability)
            abilityDamageSource.controller = context.event.lastKnownInformation.controller;
        }

        event.isIndirect = properties.isIndirect;
        event.damageSource = abilityDamageSource;

        Contract.assertNotNullLike(properties.amount);
        if (typeof properties.amount === 'function') {
            const amountFn = properties.amount as AbilityDamageAmountCardFn;
            event.amount = this.invokeAbilityAmountFunction(amountFn, context, card);
        } else if (this.isContextualAbilityDamageAmount(properties.amount)) {
            const amountFn = properties.amount as IContextualAbilityDamageAmount<TContext>;
            event.amount = this.invokeAbilityAmountFunction(amountFn, context, card);
        } else {
            event.amount = properties.amount;
        }
        event.resistAmount = this.getResistAmount(card);
    }

    private getResistAmount(card: Card): number {
        if (card.isCharacter() || card.isLocation()) {
            return card.getNumericKeywordTotal(KeywordName.Resist) ?? 0;
        }
        return 0;
    }

    protected override updateEvent(event, card: Card, context: TContext, additionalProperties): void {
        super.updateEvent(event, card, context, additionalProperties);

        this.addLastKnownInformationToEvent(event, card);
    }

    public override getCostMessage(context: TContext): [string, MsgArg[]] {
        const properties = this.generatePropertiesFromContext(context);

        if (properties.type === DamageType.Ability) {
            let amountStr: string;
            if (typeof properties.amount === 'function' || this.isContextualAbilityDamageAmount(properties.amount)) {
                const amountFn = properties.amount as AbilityDamageAmountCardFn | IContextualAbilityDamageAmount<TContext>;
                const firstTarget = Helpers.asArray(properties.target)[0] as Card;
                const resolved = this.invokeAbilityAmountFunction(amountFn, context, firstTarget);
                amountStr = String(resolved);
            } else {
                amountStr = String(properties.amount);
            }
            return ['dealing {0} damage to {1}', [amountStr, this.getTargetMessage(properties.target, context)]];
        }

        return super.getCostMessage(context);
    }

    // TODO: might need to refactor getEffectMessage generally so that it has access to the event, doesn't really work for some of the damage scenarios currently
    public override getEffectMessage(context: TContext, additionalProperties?: Partial<TProperties>): [string, MsgArg[]] {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        let amountStr = '';
        if ('amount' in properties && typeof properties.amount === 'number') {
            amountStr = `${properties.amount} `;
        }

        let damageTypeStr = '';
        if (properties.type === DamageType.Challenge) {
            damageTypeStr = 'challenge ';
        } else if ('isIndirect' in properties && properties.isIndirect) {
            damageTypeStr = 'indirect ';
        } else if ('isUnpreventable' in properties && properties.isUnpreventable) {
            damageTypeStr = 'unpreventable ';
        // } else if (properties.type === DamageType.Overwhelm) {
        //     damageTypeStr = 'overwhelm ';
        }

        return [`deal ${amountStr}${damageTypeStr}damage to {0}`, [this.getTargetMessage(properties.target, context)]];
    }
}
