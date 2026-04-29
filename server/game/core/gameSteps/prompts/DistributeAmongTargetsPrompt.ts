import type Game from '../../Game';
import type { Player } from '../../Player';
import type { Card } from '../../card/Card';
import type { IPlayerPromptStateProperties } from '../../PlayerPromptState';
import * as Contract from '../../utils/Contract';
import type { IDistributeAmongTargetsPromptData, IDistributeAmongTargetsPromptProperties, IDistributeAmongTargetsPromptMapResults, IStatefulPromptResults } from '../PromptInterfaces';
import { PromptType, StatefulPromptType } from '../PromptInterfaces';
import { UiPrompt } from './UiPrompt';

/**
 * Prompt for removing or distributing damage among target cards.
 * Response data must be returned via {@link Game.statefulPromptResults}.
 *
 * Result will be passed to `properties.resultsHandler`.
 */
export class DistributeAmongTargetsPrompt extends UiPrompt {
    private readonly _activePrompt: IPlayerPromptStateProperties;
    private readonly distributeType: string;

    public constructor(
        game: Game,
        private readonly player: Player,
        private readonly properties: IDistributeAmongTargetsPromptProperties
    ) {
        super(game);

        Contract.assertNonNegative(properties.amount);
        if (properties.maxPerTarget != null) {
            Contract.assertNonNegative(properties.maxPerTarget);
        }

        if (!properties.waitingPromptTitle) {
            properties.waitingPromptTitle = 'Waiting for opponent to choose targets for ' + properties.source.title;
        }

        let actionText: string;
        let unitSingular: string;
        let unitPlural: string;
        let prepositionText: string;

        switch (this.properties.type) {
            case StatefulPromptType.MoveDamage:
                this.distributeType = 'damage';
                actionText = 'Move';
                unitSingular = 'damage';
                unitPlural = 'damage';
                prepositionText = 'to';
                break;
            case StatefulPromptType.DistributeHealing:
                this.distributeType = 'healing';
                actionText = 'Remove';
                unitSingular = 'damage';
                unitPlural = 'damage';
                prepositionText = 'from';
                break;
            case StatefulPromptType.DistributeInk:
                this.distributeType = 'ink';
                actionText = 'Move';
                unitSingular = 'card';
                unitPlural = 'cards';
                prepositionText = 'from';
                break;
            default:
                Contract.fail(`Unknown prompt type: ${this.properties.type}`);
        }

        const upToSourceText = this.properties.canDistributeLess ? 'up to ' : '';
        const perTargetAmount = this.properties.maxPerTarget ?? this.properties.amount;
        const unitText = perTargetAmount > 1 ? unitPlural : unitSingular;
        const targetRangeText = this.properties.maxTargets
            ? (this.properties.maxTargets > 1 ? `up to ${this.properties.maxTargets}` : '1')
            : 'any number of';
        const targetText = !this.properties.maxTargets || this.properties.maxTargets > 1 ? 'targets' : 'target';

        let menuTitle = null;

        if (this.properties.destinationName) {
            menuTitle = `${actionText} ${upToSourceText}${perTargetAmount} ${unitText} ${prepositionText} ${this.properties.destinationName}`;
        } else {
            menuTitle = `${actionText} ${upToSourceText}${perTargetAmount} ${unitText} ${prepositionText} ${targetRangeText} ${targetText}`;
        }

        const promptData: IDistributeAmongTargetsPromptData = {
            type: this.properties.type,
            amount: this.properties.amount,
            canDistributeLess: this.properties.canDistributeLess,
            maxPerTarget: this.properties.maxPerTarget,
            maxTargets: this.properties.maxTargets,
            canChooseNoTargets: this.properties.canChooseNoTargets
        };

        const buttons = [{ text: 'Done', arg: 'done', command: 'statefulPromptResults' }];

        this._activePrompt = {
            menuTitle,
            promptTitle: this.properties.promptTitle || (this.properties.source ? this.properties.source.title : undefined),
            distributeAmongTargets: promptData,
            buttons: buttons,
            promptUuid: this.uuid,
            promptType: PromptType.DistributeAmongTargets
        };
    }

    protected override startActionTimer(player: Player): void {
        // due to a bug that clears the prompts when the timer message appears, we're extending the timer during this prompt for now
        player.actionTimer.start(120);
    }

    protected override highlightSelectableCards(): void {
        this.player.setSelectableCards(this.properties.legalTargets);
        this.player.opponent.setSelectableCards([]);
    }

    public override activeCondition(player) {
        return player === this.player;
    }

    public override activePromptInternal(): IPlayerPromptStateProperties {
        return this._activePrompt;
    }

    public override waitingPrompt(): IPlayerPromptStateProperties {
        return { menuTitle: this.properties.waitingPromptTitle, promptUuid: this.uuid };
    }

    public override onCardClicked(player: Player, card: Card): boolean {
        // The frontend can send cardClicked during a distribute prompt in edge cases
        // (e.g. maxTargets reached, distributionPromptData not yet synced, subcard clicks).
        // This prompt uses statefulPromptResults instead, so gracefully ignore card clicks.
        return false;
    }

    public override menuCommand(player: Player, arg: string, uuid: string): boolean {
        this.checkPlayerAndUuid(player, uuid);

        Contract.fail(`Unexpected menu command: '${arg}'`);
    }

    public override onStatefulPromptResults(player: Player, results: IStatefulPromptResults, uuid: string): boolean {
        this.checkPlayerAndUuid(player, uuid);
        const formattedResults = this.formatPromptResults(results);
        this.assertPromptResultsValid(formattedResults);
        this.properties.resultsHandler(formattedResults);
        this.complete();

        return true;
    }

    private formatPromptResults(results: IStatefulPromptResults): IDistributeAmongTargetsPromptMapResults {
        const targetsArray: [Card, number][] = results.valueDistribution
            .map((target): [Card, number] | null => {
                const card = this.properties.legalTargets.find((card) => target.uuid === card.uuid);
                return card ? [card, target.amount] : null;
            })
            .filter((entry): entry is [Card, number] => entry !== null);


        Contract.assertTrue(results.valueDistribution.length === targetsArray.length, 'Illegal prompt results, some target cards were not found');
        return { type: results.type, valueDistribution: new Map(targetsArray) };
    }

    private assertPromptResultsValid(results: IDistributeAmongTargetsPromptMapResults): asserts results is IDistributeAmongTargetsPromptMapResults {
        Contract.assertTrue(results.type === this.properties.type, `Unexpected prompt results type, expected '${this.properties.type}' but received result of type '${results.type}'`);

        const distributedValues = Array.from(results.valueDistribution.values());
        const distributedSum = distributedValues.reduce((sum, curr) => sum + curr, 0);

        if (distributedSum === 0) {
            Contract.assertTrue(
                this.properties.canChooseNoTargets,
                `Illegal prompt results for '${this._activePrompt.menuTitle}', no targets were selected and prompt requires targets`
            );

            return;
        }

        Contract.assertNonEmpty(
            distributedValues,
            `Illegal prompt results for '${this._activePrompt.menuTitle}', no targets were selected`
        );

        if (this.properties.canDistributeLess) {
            Contract.assertTrue(
                distributedSum <= this.properties.amount,
                `Illegal prompt results for '${this._activePrompt.menuTitle}', distributed ${this.distributeType} should be less than or equal to ${this.properties.amount} but instead received a total of ${distributedSum}`
            );
        } else {
            Contract.assertTrue(
                distributedSum === this.properties.amount,
                `Illegal prompt results for '${this._activePrompt.menuTitle}', distributed ${this.distributeType} should be equal to ${this.properties.amount} but instead received a total of ${distributedSum}`
            );
        }

        Contract.assertFalse(
            distributedValues.some((value) => value < 0),
            `Illegal prompt results for '${this._activePrompt.menuTitle}', result contained negative values`
        );

        if (this.properties.maxPerTarget != null) {
            Contract.assertFalse(
                distributedValues.some((value) => value > this.properties.maxPerTarget),
                `Illegal prompt results for '${this._activePrompt.menuTitle}', distributed ${this.distributeType} should be distributed with a per-target maximum of ${this.properties.maxPerTarget}`
            );
        }

        const cardsDistributedTo = Array.from(results.valueDistribution.keys());
        const illegalCardsDistributedTo = cardsDistributedTo.filter((card) => !this.properties.legalTargets.includes(card));

        if (this.properties.maxTargets) {
            Contract.assertFalse(cardsDistributedTo.length > this.properties.maxTargets,
                `Illegal prompt results for '${this._activePrompt.menuTitle}', distributed ${this.distributeType} should be distributed to maximum ${this.properties.maxTargets} targets but instead was distributed to ${cardsDistributedTo.length}`
            );
        }

        Contract.assertFalse(
            illegalCardsDistributedTo.length > 0,
            `Illegal prompt results for '${this._activePrompt.menuTitle}', the following cards were not legal targets for distribution: ${illegalCardsDistributedTo.map((card) => card.internalName).join(', ')}`
        );
    }
}
