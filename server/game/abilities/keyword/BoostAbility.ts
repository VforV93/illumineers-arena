import AbilityHelper from '../../AbilityHelper';
import type { AbilityContext } from '../../core/ability/AbilityContext';
import type { Card } from '../../core/card/Card';
import { ZoneName } from '../../core/Constants';
import type Game from '../../core/Game';
import type { IActionAbilityProps } from '../../Interfaces';
import { PutCardUnderSystem } from '../../gameSystems/PutCardUnderSystem';
import { EffectAbility } from '../../core/ability/EffectAbility';


export class BoostAbility extends EffectAbility {
    public constructor(game: Game, card: Card, properties: IActionAbilityProps) {
        const adjustedProperties = {
            ...properties,
            cost: AbilityHelper.costs.abilityActivationResourceCost(1),
            limit: new AbilityHelper.limit(game).perRound(1),  // TODO: need refactor with PR 1497
            immediateEffect: new PutCardUnderSystem({}),
        };
        super(game, card, adjustedProperties);
    }


    public override meetsRequirements(context: AbilityContext = this.createContext(), ignoredRequirements = [], thisStepOnly = false) {
        if (!ignoredRequirements.includes('zone') && this.card.zoneName !== ZoneName.Character) {
            return 'zone';
        }

        return super.meetsRequirements(context, ignoredRequirements, thisStepOnly);
    }
}