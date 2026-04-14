import type { AbilityContext } from '../core/ability/AbilityContext';
import { PlayerAction } from '../core/ability/PlayerAction';
import type { Card } from '../core/card/Card';
import { AbilityRestriction, CardActionType, EffectName, EventName, GainLoreType, KeywordName, PhaseName } from '../core/Constants';
import type { CostAdjuster } from '../core/cost/CostAdjuster';
import type { ICost } from '../core/cost/ICost';
import { TriggerHandlingMode } from '../core/event/EventWindow';
import { GameEvent } from '../core/event/GameEvent';
import type Game from '../core/Game';
import * as Contract from '../core/utils/Contract.js';
import { GainLoreSystem } from '../gameSystems/GainLoreSystem';
import * as Helpers from '../core/utils/Helpers';
import type { IActionTargetResolver } from '../TargetInterfaces';
import { exhaustSelf } from '../costs/CostLibrary';
import * as EnumHelpers from '../core/utils/EnumHelpers';
import AbilityHelper from '../AbilityHelper';
import { SelectCardSystem } from '../gameSystems/SelectCardSystem';
import { forThisTurnCardEffect } from '../gameSystems/GameSystemLibrary';

export interface IQuestActionProperties {
    title?: string;
    triggerHandlingMode?: TriggerHandlingMode;
    costAdjusters?: CostAdjuster | CostAdjuster[];
    targetResolver?: IActionTargetResolver;
    additionalCosts?: ICost[];
}

export type QuestContext = AbilityContext;  //  & { onQuestCardSource: CharacterCard }

/**
 * Implements the action for a player to quest with a character.
 */
export class QuestAction extends PlayerAction {
    public readonly costAdjusters: CostAdjuster[];

    public constructor(game: Game, card: Card, properties: IQuestActionProperties) {
        const propertiesWithDefaults = {
            title: 'Quest',
            triggerHandlingMode: TriggerHandlingMode.ResolvesTriggers,
            additionalCosts: [],
            ...properties,
            costAdjusters: Helpers.asArray(properties.costAdjusters)
        };

        super(
            game,
            card,
            propertiesWithDefaults.title,
            propertiesWithDefaults.additionalCosts.concat(exhaustSelf()),
            propertiesWithDefaults.targetResolver,
            propertiesWithDefaults.triggerHandlingMode
        );

        this.costAdjusters = Helpers.asArray(propertiesWithDefaults.costAdjusters);
    }

    public override getActionType(): CardActionType {
        return CardActionType.Quest;
    }

    public override executeHandler(context: QuestContext): void {
        Contract.assertTrue(context.source.isCharacter());
        Contract.assertTrue(context.source.hasQuestValue());

        const props = {
            type: GainLoreType.Quest,
            controller: context.player,
            loreAmount: context.source.getQuestValue()
        };

        this.game.addMessage('{0} quests with {1}', context.player, context.source);

        // First event window: GainLoreSystem and generateOnQuestEvent
        const questEvents = [
            new GainLoreSystem(props).generateEvent(context),
            this.generateOnQuestEvent(context)
        ];

        context.game.openEventWindow(questEvents);

        if (context.source.hasSomeKeyword(KeywordName.Support)) {
            // Second event window: Support effect with target selection
            const supportEffectSystem = new SelectCardSystem({
                optional: true,
                activePromptTitle: `${context.source.titleAndSubtitle} - Choose a character to Support`,
                cardCondition: (card, _context) => card.isCharacter() && card !== context.source,
                immediateEffect: forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({
                        strength: context.source.getStrength(),
                        willpower: 0,
                        lore: 0,
                        moveCost: 0,
                        singerValue: 0
                    }),
                })
            });

            context.game.queueSimpleStep(() => {
                const supportEvents = [];
                supportEffectSystem.queueGenerateEventGameSteps(supportEvents, context);
                context.game.queueSimpleStep(() => {
                    if (context.targets?.target) {
                        supportEvents.unshift(new GameEvent(EventName.OnSupportChosen, context, {
                            supportedCharacter: context.targets.target,
                            supportingCharacter: context.source,
                            player: context.player
                        }));
                    }
                    context.game.openEventWindow(supportEvents);
                }, 'open event window for quest support effect');
            }, 'set up quest support effect selection');
        }
    }

    public override isQuestAction(): boolean {
        return true;
    }

    protected generateOnQuestEvent(context: QuestContext, additionalProps: any = {}) {
        const handler = () => {
            if (additionalProps.handler) {
                additionalProps.handler();
            }
        };

        return new GameEvent(EventName.OnQuest, context, {
            player: context.player,
            card: context.source,
            originalZone: context.source.zoneName,
            handler
        });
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
        if (
            context.player.hasRestriction(AbilityRestriction.Quest, context) ||
            context.source.hasRestriction(AbilityRestriction.Quest, context) ||
            context.source.hasSomeKeyword(KeywordName.Reckless)
        ) {
            return 'restriction';
        }
        if (
            !ignoredRequirements.includes('phase') &&
            context.game.currentPhase !== PhaseName.Action
        ) {
            return 'phase';
        }
        if (
            !ignoredRequirements.includes('cannotTrigger') &&
            !context.source.canQuest(context)
        ) {
            return 'cannotTrigger';
        }
        if (context.source.isCharacter() && context.source.hasFreshInk() && context.source.isFreshInk && !context.source.hasOngoingEffect(EffectName.CanQuestWhileFresh)) {
            return 'freshInk';
        }
        return super.meetsRequirements(context, ignoredRequirements);
    }

    public override getCosts(context) {
        const costs = super.getCosts(context);
        if (context.player.hasOngoingEffect(EffectName.AdditionalQuestCost)) {
            const additionalQuestCosts = context.player
                .getOngoingEffectValues(EffectName.AdditionalQuestCost)
                .map((effect) => effect(context))
                // filter out any undefined or null cost
                .filter((cost) => cost);
            return costs.concat(additionalQuestCosts);
        }
        return costs;
    }
}