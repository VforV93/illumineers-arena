import type { AbilityContext } from '../core/ability/AbilityContext';
import type { Card } from '../core/card/Card';
import type { MsgArg } from '../core/chat/GameChat';
import { CardType, EventName, GameStateChangeRequired, PhaseName } from '../core/Constants';
import { type ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import * as Contract from '../core/utils/Contract';
import type { IDamageSource, IDefeatSource } from '../IDamageOrDefeatSource';
import { DefeatSourceType } from '../IDamageOrDefeatSource';
import { DefeatCardSystem } from './DefeatCardSystem';

/** Characters/locations expose this from their property mixins (`state` is protected). */
interface ICardWithClearPendingDamageDefeat {
    clearPendingDamageDefeatIfHealedOutOfDangerZone(): void;
}

function clearStaleDamagePendingDefeatIfApplicable(card: Card): void {
    if (!card.isCharacter() && !card.isLocation()) {
        return;
    }
    (card as unknown as ICardWithClearPendingDamageDefeat).clearPendingDamageDefeatIfHealedOutOfDangerZone();
}

export interface IFrameworkDefeatCardProperties extends ICardTargetSystemProperties {
    defeatSource: IDamageSource | DefeatSourceType.UniqueRule | DefeatSourceType.FrameworkEffect;
    defeatedByExpiringLastingEffect?: boolean;
    target?: Card | Card[];
}

/**
 * Extension of {@link DefeatCardSystem} that handles special cases where a card is defeated indirectly by a framework effect
 * such as damage or the unique rule. Card implementations **should not** use this system.
 */
export class FrameworkDefeatCardSystem<TContext extends AbilityContext = AbilityContext> extends DefeatCardSystem<TContext, IFrameworkDefeatCardProperties> {
    public override readonly name = 'defeat';
    public override readonly eventName = EventName.OnCardBanished;
    protected override readonly targetTypeFilter = [CardType.Character]; // TODO: PRIMA ERA WildcardCardType.unit e upgrade

    protected override readonly defaultProperties: Partial<IFrameworkDefeatCardProperties> = {
        defeatedByExpiringLastingEffect: false,
    };

    public override getEffectMessage(context: TContext): [string, MsgArg[]] {
        const properties = this.generatePropertiesFromContext(context);

        let causeStr: string;
        switch (properties.defeatSource) {
            case DefeatSourceType.UniqueRule:
                causeStr = 'unique rule';
                break;
            case DefeatSourceType.FrameworkEffect:
                causeStr = 'damage';
                break;
            default:
                Contract.fail(`Unexpected framework defeat reason: '${properties.defeatSource}'`);
        }

        return ['banish {0} due to {1}', [this.getTargetMessage(properties.target, context), causeStr]];
    }

    // fully override the base canAffect method since nothing can interrupt defeat due to framework effect
    public override canAffectInternal(
        card: Card,
        context: TContext,
        additionalProperties: Partial<IFrameworkDefeatCardProperties> = {},
        _mustChangeGameState = GameStateChangeRequired.None
    ): boolean {
        if (!card.canBeInPlay() || !card.isInPlay()) {
            return false;
        }

        const { defeatSource } = this.generatePropertiesFromContext(context, additionalProperties);
        if (defeatSource !== DefeatSourceType.UniqueRule) {
            // Damage-based framework defeat: re-check at resolution time — damage may have been removed by a later
            // "Then" step of the same ability before this subwindow runs. Applies to characters and locations (both use
            // removeDamage → clearPendingDamageDefeatIfHealedOutOfDangerZone when healed below current willpower).
            const isDamageDefeatableByWillpower = card.isCharacter() || card.isLocation();
            if (isDamageDefeatableByWillpower && card.damage < card.getWillpower()) {
                // Defeat event is skipped (e.g. willpower rose during a prior "Then" step). Clear stale pendingDefeat —
                // removeDamage alone does not run when only WP changes.
                clearStaleDamagePendingDefeatIfApplicable(card);
                return false;
            }
        }

        return true;
    }

    protected override buildDefeatSource(defeatSource: IDamageSource | DefeatSourceType.Ability | DefeatSourceType.UniqueRule | DefeatSourceType.FrameworkEffect, event: any, card: Card, context: TContext): IDefeatSource {
        if (typeof defeatSource === 'object' || defeatSource === DefeatSourceType.Ability) {
            return super.buildDefeatSource(defeatSource, event, card, context);
        }

        const properties = this.generatePropertiesFromContext(context);

        switch (defeatSource) {
            case DefeatSourceType.UniqueRule:
                return { type: DefeatSourceType.UniqueRule, player: card.controller };
            case DefeatSourceType.FrameworkEffect:
                // 1.18.1.C If the above does not apply, and a unit is defeated during the regroup phase or when a lasting effect expires,
                // no player is considered to have defeated that unit.
                if (context.game.currentPhase === PhaseName.Ready || properties.defeatedByExpiringLastingEffect) {
                    return { type: DefeatSourceType.FrameworkEffect, player: null };
                }

                // 1.18.1.D If the above does not apply, and a unit is defeated by having 0 remaining HP,
                // the most recent player whose ability or effect changed the remaining HP of that unit is considered to have defeated that unit.
                if (card && card.isCharacter()) {
                    return { type: DefeatSourceType.FrameworkEffect, player: card.lastPlayerToModifyHp };
                }

                // 1.18.1.E If the above does not apply, the active player is considered to have defeated that unit.
                return { type: DefeatSourceType.FrameworkEffect, player: context.game.actionPhaseActivePlayer };

            default:
                Contract.fail(`Unexpected value for framework defeat source: ${defeatSource}`);
        }
    }
}
