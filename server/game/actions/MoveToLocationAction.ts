import type { AbilityContext } from '../core/ability/AbilityContext';
import { PlayerAction } from '../core/ability/PlayerAction';
import type { Card } from '../core/card/Card';
import { CardActionType, EventName, RelativePlayer, TargetMode } from '../core/Constants';
import type { ICost } from '../core/cost/ICost';
import type Game from '../core/Game';
import { MoveToLocationSystem, type IMoveToLocationProperties } from '../gameSystems/MoveToLocationSystem';
import * as EnumHelpers from '../core/utils/EnumHelpers.js';
import * as Contract from '../core/utils/Contract';
import * as Helpers from '../core/utils/Helpers';
import { GameEvent } from '../core/event/GameEvent';
import { moveToLocation } from '../gameSystems/GameSystemLibrary';
import type { CharacterCard } from '../core/card/CharacterCard';
import type { ILocationCard } from '../core/card/propertyMixins/LocationProperties';
import {
    type IFreeMoveCostLocation,
    type IMoveCostDiscount,
    type IMoveCostDiscountProvider,
    MoveCostDiscountChoiceCost,
    MoveToLocationInkCost
} from '../core/cost/MoveToLocationCosts';

export class MoveToLocationAction extends PlayerAction {
    public constructor(game: Game, card: Card, private moveToLocationProperties?: IMoveToLocationProperties) {
        moveToLocationProperties = { ...moveToLocationProperties };

        super(game, card, 'Move to Location', [], {
            mode: TargetMode.Single,
            cardCondition: moveToLocationProperties.targetCondition,
            immediateEffect: moveToLocation(moveToLocationProperties),
            controller: RelativePlayer.Self,
            activePromptTitle: 'Choose a location to move to',
            waitingPromptTitle: `Waiting for opponent to move ${card.titleAndSubtitle} to location`,
            cannotTargetFirst: false,
        });
    }

    public override getActionType(): CardActionType {
        return CardActionType.MoveToLocation;
    }

    public override getCosts(context: AbilityContext): ICost[] {
        const superCosts = super.getCosts(context);
        const targetArray = context.target ? Helpers.asArray(context.target) : [];
        Contract.assertTrue(targetArray.length <= 1, 'MoveToLocationAction expects at most one target');
        const target = targetArray.length === 1 && targetArray[0]?.isLocation?.()
            ? targetArray[0] as ILocationCard
            : undefined;
        if (target) {
            return superCosts.concat(this.buildMoveCosts(context, target));
        }
        return superCosts;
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

        if (!context.source.isCharacter()) {
            return 'character';
        }

        if (!this.targetResolvers[0].hasLegalTarget(context)) {
            return 'target';
        }

        return super.meetsRequirements(context, ignoredRequirements);
    }

    public override executeHandler(context: AbilityContext): void {
        const targetArray = context.target ? Helpers.asArray(context.target) : [];
        Contract.assertTrue(targetArray.length === 1, 'MoveToLocationAction requires exactly one target');
        const target = targetArray[0];
        const props = {
            originalReadyInksCount: this.moveToLocationProperties.originalReadyInksCount,
            controller: context.player,
            source: context.source,
            target,
        };

        const event = new MoveToLocationSystem(props).generateEvent(context, {}, true);
        const moveEvent = event as GameEvent & { lastKnownInformation?: Record<string, unknown> };
        moveEvent.lastKnownInformation = moveEvent.lastKnownInformation ?? {};
        moveEvent.lastKnownInformation.parentLocation = (context.source as CharacterCard).parentLocation ?? undefined;
        context.game.addSubwindowEvents([event]);
    }

    protected generateOnMoveToLocationEvent(context: AbilityContext, additionalProps: { handler?: () => void } = {}) {
        const handler = () => {
            if (additionalProps.handler) {
                additionalProps.handler();
            }
        };

        return new GameEvent(EventName.OnCharacterMovesToLocation, context, {
            player: context.player,
            card: context.source,
            originalZone: context.source.zoneName,
            handler
        });
    }

    private buildMoveCosts(context: AbilityContext, target: ILocationCard): ICost[] {
        if ((target as IFreeMoveCostLocation).isMoveFreeForCharacter?.(context, context.source)) {
            return [];
        }

        const costs: ICost[] = [];
        const getDiscount = (context: AbilityContext) => this.getMoveCostDiscount(context, target);

        if (getDiscount(context)) {
            costs.push(new MoveCostDiscountChoiceCost(getDiscount));
        }

        costs.push(new MoveToLocationInkCost(target.getMoveCost(), getDiscount));

        return costs;
    }

    private getMoveCostDiscount(context: AbilityContext, target: Card): IMoveCostDiscount | null {
        const source = context.source as IMoveCostDiscountProvider;
        return source.getMoveCostDiscount?.(context, target) ?? null;
    }
}