import type { ITargetResolverBase } from '../../../TargetInterfaces';
import type { AbilityContext } from '../AbilityContext';
import * as Contract from '../../utils/Contract';
import { RelativePlayer, Stage } from '../../Constants';
import type { Player } from '../../Player';
import type { IPassAbilityHandler } from '../../gameSteps/AbilityResolver';
import type { PlayerOrCardAbility } from '../PlayerOrCardAbility';
import type { GameSystem } from '../../gameSystem/GameSystem';

export interface ITargetResult {
    canIgnoreAllCosts?: boolean;
    cancelled?: boolean;
    payCostsFirst?: boolean;
    delayTargeting?: TargetResolver<ITargetResolverBase<AbilityContext>>;
    canCancel?: boolean;
    hasEffectiveTargets?: boolean;
}

/**
 * Base class for all target resolvers.
 */
export abstract class TargetResolver<TProps extends ITargetResolverBase<AbilityContext>> {
    public readonly dependsOnOtherTarget: boolean;

    protected dependentTarget = null;
    protected dependentCost = null;

    public constructor(public name: string, protected properties: TProps, ability: PlayerOrCardAbility = null) {
        if (this.properties.dependsOn) {
            this.dependsOnOtherTarget = true;
            Contract.assertNotNullLike(ability);

            const dependsOnTarget = ability.targetResolvers.find((target) => target.name === this.properties.dependsOn);

            // assert that the target we depend on actually exists
            Contract.assertNotNullLike(dependsOnTarget);
            // TODO: Change the dependsOn system to allow multiple dependent targets.
            if (dependsOnTarget.dependentTarget != null) {
                throw new Error(`Attempting to set dependent target ${this.name} for source target ${dependsOnTarget.name} but it already has one. Having multiple dependent targets for the same source target has not yet been implemented`);
            }

            dependsOnTarget.dependentTarget = this;
        } else {
            this.dependsOnOtherTarget = false;
        }
    }

    public abstract hasLegalTarget(context: AbilityContext): boolean;

    public abstract checkTarget(context: AbilityContext): boolean;

    protected abstract hasTargetsChosenByPlayerInternal(context: AbilityContext, player?: Player): boolean;

    protected abstract resolveInternal(player: Player, context: AbilityContext, targetResults: ITargetResult, passPrompt?: IPassAbilityHandler): void;

    public canResolve(context: AbilityContext) {
        // if this depends on another target, that will check hasLegalTarget already
        return !!this.properties.dependsOn || this.hasLegalTarget(context);
    }

    public resolve(context: AbilityContext, targetResults: ITargetResult, passPrompt?: IPassAbilityHandler) {
        if (targetResults.cancelled || targetResults.payCostsFirst || targetResults.delayTargeting) {
            return;
        }

        if ('condition' in this.properties && typeof this.properties.condition === 'function' && !this.properties.condition(context)) {
            return;
        }

        // If the target was pre-injected by directAction and is already valid, skip the selection prompt.
        // This guard is intentionally scoped to preInjectedTargets so that the normal retargeting path
        // (resolveRemainingTargets) always re-prompts the player even when a stale target is still legal.
        // setTargetResult is called so that subclass overrides (e.g. CardTargetResolver) can normalize the
        // injected value to the expected format (single card for TargetMode.Single, array otherwise).
        if (context.preInjectedTargets && this.checkTarget(context)) {
            this.setTargetResult(context, context.targets[this.name]);
            return;
        }

        const player = this.getChoosingPlayer(context);
        if (player === context.player.opponent && context.stage === Stage.PreTarget) {
            targetResults.delayTargeting = this;
            return;
        }

        this.resolveInternal(player, context, targetResults, passPrompt);
    }

    protected getDefaultProperties(context: AbilityContext) {
        const activePromptTitleConcrete = typeof this.properties.activePromptTitle === 'function' ? this.properties.activePromptTitle(context) : this.properties.activePromptTitle;

        let defaultWaitingPromptTitle: string;
        let defaultHideMenuTitle = false;
        if ('waitingPromptTitle' in this.properties) {
            defaultWaitingPromptTitle = this.properties.waitingPromptTitle as string;
        } else if (context.ability?.isCardAbility() && context.source && 'title' in context.source && context.source.title) {
            // For card abilities, use the card's title
            defaultWaitingPromptTitle = `Waiting for opponent to resolve ${context.source.titleAndSubtitle}`;
        } else if (context.ability?.type === 'effect') {
            defaultWaitingPromptTitle = 'Waiting for opponent to take an action or pass';
            defaultHideMenuTitle = true;
        } else {
            defaultWaitingPromptTitle = 'Waiting for opponent';
        }

        return {
            activePromptTitle: activePromptTitleConcrete,
            waitingPromptTitle: defaultWaitingPromptTitle,
            hideMenuTitle: defaultHideMenuTitle,
            context: context,
            source: context.source
        };
    }

    protected setTargetResult(context: AbilityContext, target) {
        context.targets[this.name] = target;
        if (this.name === 'target') {
            context.target = target;
        }
    }

    public hasTargetsChosenByPlayer(context: AbilityContext, player: Player = context.player) {
        if (this.getChoosingPlayer(context) === player) {
            return true;
        }

        Contract.assertFalse(
            this.dependsOnOtherTarget &&
            context.targets[this.properties.dependsOn] == null &&
            context.selects[this.properties.dependsOn] == null,
            `Attempting to evaluate target resolver '${this.name}' but dependent target '${this.properties.dependsOn}' is not present in context`
        );

        return this.hasTargetsChosenByPlayerInternal(context, player);
    }

    public getChoosingPlayer(context: AbilityContext) {
        if (context.choosingPlayerOverride) {
            return context.choosingPlayerOverride;
        }

        let playerProp = this.properties.choosingPlayer;
        if (typeof playerProp === 'function') {
            playerProp = playerProp(context);
        }
        return playerProp === RelativePlayer.Opponent ? context.player.opponent : context.player;
    }

    public getGameSystems(context: AbilityContext): GameSystem | GameSystem[] {
        return this.properties.immediateEffect ? [this.properties.immediateEffect] : [];
    }
}
