import AbilityHelper from '../../../AbilityHelper';
import type { IAbilityLimit } from '../../../core/ability/AbilityLimit';
import type { AbilityContext } from '../../../core/ability/AbilityContext';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { Card } from '../../../core/card/Card';

// rules_text: ON PATROL Once during your turn, you may pay 1 less to move this character to a location.

export default class RakshaFearlessMother extends CharacterCard {
    private onPatrolLimit?: IAbilityLimit;

    protected override getImplementationId () {
        return {
            id: '107_WHI',
            internalName: 'raksha_fearless mother',
        };
    }

    public getMoveCostDiscount(context: AbilityContext, target: Card) {
        const onPatrolLimit = this.getOnPatrolLimit();
        if (!target.isLocation() || onPatrolLimit.isAtMax(context.player)) {
            return null;
        }

        return {
            title: '[ON PATROL]',
            amount: 1,
            markUsed: () => onPatrolLimit.increment(context.player)
        };
    }

    private getOnPatrolLimit(): IAbilityLimit {
        if (!this.onPatrolLimit) {
            this.onPatrolLimit = this.game.abilityLimit.perRound(1);
            this.onPatrolLimit.registerEvents(this.game);
        }

        return this.onPatrolLimit;
    }
}
