import type { AbilityContext } from '../core/ability/AbilityContext';
import { PlayerAction } from '../core/ability/PlayerAction';
import type { Card } from '../core/card/Card';
import { EventName, RelativePlayer, TargetMode } from '../core/Constants';
import type { ICost } from '../core/cost/ICost';
import type Game from '../core/Game';
import { MoveToLocationSystem, type IMoveToLocationProperties } from '../gameSystems/MoveToLocationSystem';
import * as EnumHelpers from '../core/utils/EnumHelpers.js';
import * as Contract from '../core/utils/Contract';
import { GameEvent } from '../core/event/GameEvent';
import { moveToLocation } from '../gameSystems/GameSystemLibrary';
import AbilityHelper from '../AbilityHelper';
import type { CharacterCard } from '../core/card/CharacterCard';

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

    public override getCosts(context: AbilityContext): ICost[] {
        const superCosts = super.getCosts(context);
        if (context.target) {
            Contract.assertTrue(context.target.isLocation());
            const cost = AbilityHelper.costs.abilityActivationResourceCost(context.target.getMoveCost());

            return superCosts.concat(cost);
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
        const props = {
            originalReadyInksCount: this.moveToLocationProperties.originalReadyInksCount,
            controller: context.player,
            source: context.source,
            target: context.target,
        };

        const event = new MoveToLocationSystem(props).generateEvent(context, {}, true);
        (event as any).lastKnownInformation.movingCharacterLocation = (context.source as CharacterCard).parentLocation ?? undefined;
        context.game.addSubwindowEvents([event]);
    }

    protected generateOnMoveToLocationEvent(context: AbilityContext, additionalProps: any = {}) {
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
}