import { CardTargetSystem, type ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import { DamageCounterType } from '../core/Constants';
import { CardType, EventName, GameStateChangeRequired } from '../core/Constants';
import type { Card } from '../core/card/Card';
import type { AbilityContext } from '../core/ability/AbilityContext';
import * as EnumHelpers from '../core/utils/EnumHelpers';
import * as Contract from '../core/utils/Contract';
import type { ICharacterCard } from '../core/card/propertyMixins/CharacterProperties';
import type { IDamagedOrDefeatedByAbility } from '../IDamageOrDefeatSource';
import * as Helpers from '../core/utils/Helpers';
import * as ChatHelpers from '../core/chat/ChatHelpers';
import type { MsgArg } from '../core/chat/GameChat';

export interface IDamageCounterProperties extends ICardTargetSystemProperties {
    type: DamageCounterType;
    amount: number | ((card: ICharacterCard) => number);

    source?: Card | Card[];
}


export class DamageCounterSystem<TContext extends AbilityContext = AbilityContext, TProperties extends IDamageCounterProperties = IDamageCounterProperties> extends CardTargetSystem<TContext, TProperties> {
    public override readonly name: string = 'damageCounter';
    public override readonly eventName = EventName.OnPutDamageCounter;

    protected override readonly targetTypeFilter = [CardType.Character];

    public eventHandler(event): void {
        const eventDamageAmount = event.amount;

        event.damageDealt = event.card.addDamage(eventDamageAmount, event.damageSource);
        event.context.game.addMessage('{0} {1}s {2} damage {3} to {4}', event.player, event.type, eventDamageAmount, ChatHelpers.pluralize(eventDamageAmount, 'counter', 'counters'), event.card);
    }

    public override canAffectInternal(card: Card, context: TContext, additionalProperties: Partial<TProperties> = {}, mustChangeGameState = GameStateChangeRequired.None) {
        const properties = this.generatePropertiesFromContext(context);

        if (!EnumHelpers.isAttackableZone(card.zoneName)) {
            return false;
        }

        // check cases where a game state change is required
        if (properties.isCost || mustChangeGameState !== GameStateChangeRequired.None) {
            // Not sure if we need this restriction, is there a restriction when moving damage?
            // if (
            //     card.hasRestriction(AbilityRestriction.ReceiveDamage, context) &&
            //     (properties.type !== DamageType.Ability || !properties.isIndirect && !properties.isUnpreventable)
            // ) {
            //     return false;
            // }

            if ('amount' in properties) {
                if (typeof properties.amount === 'function') {
                    Contract.assertTrue(card.isCharacter());

                    if (properties.amount(card) === 0) {
                        return false;
                    }
                }

                if (properties.amount === 0) {
                    return false;
                }
            }
        }

        return super.canAffectInternal(card, context);
    }

    protected override addPropertiesToEvent(event, card: Card, context: TContext, additionalProperties: Partial<TProperties>) {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);
        super.addPropertiesToEvent(event, card, context, additionalProperties);

        event.type = properties.type;

        this.addDamagePropertiesToEvent(event, card, context, properties);

        Contract.assertTrue(card.canBeDamaged());

        const damageAmount = this.getDamageAmountFromEvent(event);

        // Check if the damage will defeat the card, this can be used by abilities (e.g. Tarfful) to determine if the card will be defeated or not
        event.willDefeat = damageAmount >= card.remainingHp;
    }

    private addDamagePropertiesToEvent(event: any, card: Card, context: TContext, properties: IDamageCounterProperties): void {
        const counterDamageSource: IDamagedOrDefeatedByAbility = {
            type: properties.type,
            player: context.player,
            card: card,
            event
        };

        event.damageSource = counterDamageSource;
        Contract.assertNotNullLike(properties.amount);
        event.amount = typeof properties.amount === 'function' ? (properties.amount as (Event) => number)(card) : properties.amount;
    }

    private getDamageAmountFromEvent(event: any): number {
        return event.amount;
    }

    protected override updateEvent(event, card: Card, context: TContext, additionalProperties): void {
        super.updateEvent(event, card, context, additionalProperties);

        this.addLastKnownInformationToEvent(event, card);
    }

    public override getCostMessage(context: TContext): [string, MsgArg[]] {
        const properties = this.generatePropertiesFromContext(context);

        if (properties.type === DamageCounterType.Move) {
            return ['moving {0} damage counter to {1}', [String(Helpers.derive(properties.amount, properties.target)), this.getTargetMessage(properties.target, context)]];
        }

        // properties.type === DamageCounterType.Add - Remaining case
        return ['adding {0} damage counter to {1}', [String(Helpers.derive(properties.amount, properties.target)), this.getTargetMessage(properties.target, context)]];
    }

    // TODO: might need to refactor getEffectMessage generally so that it has access to the event, doesn't really work for some of the damage scenarios currently
    public override getEffectMessage(context: TContext, additionalProperties?: Partial<TProperties>): [string, any[]] {
        const properties = this.generatePropertiesFromContext(context, additionalProperties);

        let amountStr = '';
        if ('amount' in properties && typeof properties.amount === 'number') {
            amountStr = `${properties.amount} `;
        }

        let damageTypeStr = '';
        if (properties.type === DamageCounterType.Add) {
            damageTypeStr = 'adding ';
        } else if (properties.type === DamageCounterType.Move) {
            damageTypeStr = 'moving ';
        }

        return [`${damageTypeStr} ${amountStr} damage to {0}`, [this.getTargetMessage(properties.target, context)]];
    }
}