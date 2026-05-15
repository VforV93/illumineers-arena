import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import { AbilityRestriction, CardType, EventName, GameStateChangeRequired } from '../core/Constants';
import * as EnumHelpers from '../core/utils/EnumHelpers';
import { CardTargetSystem, type ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import type { ICharacterCard } from '../core/card/propertyMixins/CharacterProperties';

export interface IHealProperties extends ICardTargetSystemProperties {
    amount: number | ((card: ICharacterCard) => number);

    /** True when damage is being removed (not moved). */
    isRemoving?: boolean;
}

export class HealSystem<TContext extends AbilityContext = AbilityContext> extends CardTargetSystem<TContext, IHealProperties> {
    public override readonly name = 'heal';
    public override readonly eventName = EventName.OnDamageHealed;
    protected override readonly targetTypeFilter = [CardType.Character, CardType.Location];

    public eventHandler(event): void {
        event.damageHealed = event.card.removeDamage(event.healAmount);
    }

    public override getEffectMessage(context: TContext): [string, any[]] {
        const { amount, target } = this.generatePropertiesFromContext(context);

        return ['Remove {0} damage from {1}', [amount, target]];
    }

    public override canAffectInternal(card: Card, context: TContext, additionalProperties: Partial<IHealProperties> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        const properties = this.generatePropertiesFromContext(context);
        if (!card.canBeDamaged()) {
            return false;
        }
        if (!EnumHelpers.isAttackableZone(card.zoneName)) {
            return false;
        }
        if ((properties.isCost || mustChangeGameState !== GameStateChangeRequired.None) && (properties.amount === 0 || card.damage === 0 || card.hasRestriction(AbilityRestriction.BeHealed, context))) {
            return false;
        }
        // Pending framework defeat blocks most targeting; still allow removing damage (move-damage heal step and
        // "Then" effects in the same ability window before the defeat subwindow resolves). Characters and locations
        // share removeDamage → clearPendingDamageDefeatIfHealedOutOfDangerZone (see FrameworkDefeatCardSystem).
        if ((card.isCharacter() || card.isLocation()) && card.isInPlay() && card.pendingDefeat && properties.isRemoving) {
            return this.isTargetTypeValid(card);
        }
        return super.canAffectInternal(card, context, additionalProperties, mustChangeGameState);
    }

    protected override addPropertiesToEvent(event, card: Card, context: TContext, additionalProperties: Partial<IHealProperties>): void {
        const { amount, isRemoving } = this.generatePropertiesFromContext(context, additionalProperties);
        super.addPropertiesToEvent(event, card, context, additionalProperties);
        event.healAmount = typeof amount === 'function' ? (amount as (Event) => number)(card) : amount;
        event.damageHealed = 0; // initialize damageHealed in case the event is cancelled
        event.isRemoving = isRemoving || false;
    }
}
