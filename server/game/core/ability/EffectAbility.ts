import type { AbilityContext } from './AbilityContext.js';
import { CardAbility } from './CardAbility.js';
import { CardActionType, PhaseName, SubStepCheck } from '../Constants.js';
import type { IEffectAbilityProps } from '../../Interfaces.js';
import type { Card } from '../card/Card.js';
import type Game from '../Game.js';
import type { ITargetResult } from './abilityTargets/TargetResolver.js';
import type { IPassAbilityHandler } from '../gameSteps/AbilityResolver.js';
import * as Contract from '../utils/Contract.js';
import { ExertSystem } from '../../gameSystems/ExertSystem.js';
import { PromptType } from '../gameSteps/PromptInterfaces.js';
import { registerState } from '../state/class-decorators.js';

/**
 * Represents an action ability provided by card text.
 *
 * Properties:
 * title        - string that is used within the card menu associated with this
 *                action.
 * condition    - optional function that should return true when the action is
 *                allowed, false otherwise. It should generally be used to check
 *                if the action can modify game state (step #1 in ability
 *                resolution in the rules).
 * cost         - object or array of objects representing the cost required to
 *                be paid before the action will activate. See Costs.
 * phase        - string representing which phases the action may be executed.
 *                Defaults to 'any' which allows the action to be executed in
 *                any phase.
 * zone     - string indicating the zone the card should be in in order
 *                to activate the action. Defaults to 'play area'.
 * limit        - optional AbilityLimit object that represents the max number of
 *                uses for the action as well as when it resets.
 * clickToActivate - boolean that indicates the action should be activated when
 *                   the card is clicked.
 */
@registerState({ copyMode: 'shallow', autoInitialize: false })
export class EffectAbility extends CardAbility {
    protected anyPlayer: boolean;
    protected phase: string;
    protected meetsFreshInk: boolean;

    public readonly condition?: (context?: AbilityContext) => boolean;
    public readonly requiresConfirmation: boolean;
    private earlyTargetResults?: ITargetResult;

    public constructor(game: Game, card: Card, properties: IEffectAbilityProps) {
        super(game, card, properties);

        this.phase = properties.phase ?? PhaseName.Action;  //  TODO PhaseName.Main
        this.condition = properties.condition;
        this.requiresConfirmation = properties.requiresConfirmation ?? false;

        this.meetsFreshInk = Array.isArray(this.cost) && this.cost.some((cost) => cost.gameSystem instanceof ExertSystem);

        Contract.assertTrue(card.canRegisterActionAbilities(), `Card '${card.internalName}' cannot have action abilities`);
    }

    public override meetsRequirements(context: AbilityContext = this.createContext(), ignoredRequirements = [], thisStepOnly = false) {
        if (!ignoredRequirements.includes('zone') && !this.isInValidZone(context)) {
            return 'zone';
        }

        if (!ignoredRequirements.includes('phase') && this.phase !== 'any' && this.phase !== this.game.currentPhase) {
            return 'phase';
        }

        if (!ignoredRequirements.includes('condition') && this.condition && !this.condition(context)) {
            return 'condition';
        }

        if (!ignoredRequirements.includes('freshInk') && this.meetsFreshInk && context.source.isCharacter() && context.source.hasFreshInk() && context.source.isFreshInk) {
            return 'freshInk';
        }

        return super.meetsRequirements(context, ignoredRequirements, thisStepOnly);
    }

    public override resolveEarlyTargets(context: AbilityContext, passHandler?: IPassAbilityHandler, canCancel: boolean = false): ITargetResult {
        this.earlyTargetResults = super.resolveEarlyTargets(context, passHandler, canCancel);

        this.game.queueSimpleStep(() => {
            if (this.earlyTargetResults.cancelled || !this.earlyTargetResults.canCancel) {
                return;
            }

            const requirements = this.meetsRequirements(context, [], true);

            // We consider the action ability to have an effect if it meets the requirements and it has no costs or a legal effect.
            // Otherwise, we prompt the player to confirm that they didn't trigger it by mistake.
            if (requirements === '' && ((this.getCosts(context).length === 0) || this.hasAnyLegalEffects(context, SubStepCheck.ThenIfYouDo))) {
                return;
            }

            this.game.promptWithHandlerMenu(context.player, {
                activePromptTitle: `The ability "${this.title}" will have no effect. Are you sure you want to use it?`,
                choices: ['Use it anyway', 'Cancel'],
                promptType: PromptType.ChooseModal,
                gameObject: this.card.uuid,
                handlers: [
                    () => undefined,
                    () => {
                        this.earlyTargetResults.cancelled = true;
                    }
                ]
            });
        }, 'check if action ability has any effect');

        return this.earlyTargetResults;
    }

    public override getActionType(): CardActionType {
        return CardActionType.ActivatedAbility;
    }

    public override isActionAbility(): this is EffectAbility {
        return true;
    }
}
