import type { AbilityContext } from '../core/ability/AbilityContext.js';
import { PlayerAction } from '../core/ability/PlayerAction.js';
import { AbilityRestriction, CardActionType, KeywordName, TargetMode, WildcardZoneName } from '../core/Constants.js';
import * as EnumHelpers from '../core/utils/EnumHelpers.js';
import { exhaustSelf } from '../costs/CostLibrary.js';
import type { Card } from '../core/card/Card';
import type { IAttackProperties } from '../gameSystems/AttackStepsSystem.js';
import { AttackStepsSystem } from '../gameSystems/AttackStepsSystem';
import { GameSystemCost } from '../core/cost/GameSystemCost.js';
import { ExertSystem } from '../gameSystems/ExertSystem';
import type Game from '../core/Game.js';
import type { ICharacterCard } from '../core/card/propertyMixins/CharacterProperties.js';
import type { ICost } from '../core/cost/ICost.js';

interface IInitiateAttackProperties extends IAttackProperties {
    allowExertedAttacker?: boolean;
    additionalCosts?: ICost[];
}

/**
 * Implements the action for a player to initiate an attack from a character.
 * Calls {@link AttackStepsSystem} to resolve the attack.
 *
 * Default behaviors can be overridden by passing in an {@link IInitiateAttackProperties} object.
 * See {@link GameSystemLibrary.initiateAttack} for using it in abilities.
 */
export class InitiateAttackAction extends PlayerAction {
    public constructor(game: Game, card: Card, private attackProperties?: IInitiateAttackProperties) {
        const exhaustCost = attackProperties?.allowExertedAttacker
            ? new GameSystemCost(new ExertSystem({ isCost: true }), true)
            : exhaustSelf();

        const allCosts = [exhaustCost, ...(attackProperties?.additionalCosts ?? [])];

        super(game, card, 'Challenge', allCosts, {
            mode: TargetMode.BetweenVariable,
            minNumCardsFunc: () => 1,
            maxNumCardsFunc: (context: AbilityContext) => (context.source as ICharacterCard).getMaxCharacterAttackLimit(),
            useSingleSelectModeFunc: (attacker: ICharacterCard, possibleTargets: Card[]) => (attacker.getMaxCharacterAttackLimit() === 1 || possibleTargets.length === 1 || possibleTargets.some((card) => card.isLocation()) && possibleTargets.filter((card) => card.isCharacter()).length === 1), // todo: prima era (attacker.getMaxUnitAttackLimit() === 1 || possibleTargets.length === 1 || possibleTargets.some((card) => card.isBase()) && possibleTargets.filter((card) => card.isUnit()).length === 1),
            multiSelectCardCondition: (card: Card, selectedCards: Card[]) => true, // todo: prima era (card.isBase() ? selectedCards.length === 0 : !selectedCards.some((card) => card.isBase())),
            immediateEffect: new AttackStepsSystem(Object.assign({}, attackProperties, { attacker: card })),
            zoneFilter: WildcardZoneName.AnyAttackable,
            attackTargetingHighlightAttacker: card,
            activePromptTitle: 'Choose a target for challenge',
            waitingPromptTitle: `Waiting for opponent to choose a target for ${card.titleAndSubtitle} challenge`
        });
    }

    public override getActionType(): CardActionType {
        return CardActionType.Challenge;
    }

    public override meetsRequirements(context = this.createContext(), ignoredRequirements: string[] = []): string {
        if (context.player !== context.source.controller) {
            return 'player';
        }
        if (
            !ignoredRequirements.includes('zone') &&
            !EnumHelpers.isPlay(context.source.zoneName)
        ) {
            return 'zone';
        }
        if (context.player.hasRestriction(AbilityRestriction.Attack, context)) {
            return 'restriction';
        }
        if (!this.targetResolvers[0].hasLegalTarget(context)) {
            return 'target';
        }
        if (context.source.isCharacter() && context.source.hasFreshInk() && context.source.isFreshInk && !context.source.hasSomeKeyword(KeywordName.Rush)) {
            return 'freshInk';
        }

        return super.meetsRequirements(context, ignoredRequirements);
    }

    public override executeHandler(context: AbilityContext): void {
        const attackSystemProperties = Object.assign(this.attackProperties ?? {}, {
            attacker: context.source
        });

        new AttackStepsSystem(attackSystemProperties).resolve(context.target, context);
    }

    public override isAttackAction(): this is InitiateAttackAction {
        return true;
    }
}
