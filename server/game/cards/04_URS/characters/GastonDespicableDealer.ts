import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: DUBIOUS RECRUITMENT — You pay 2 less for the next character you play this turn.
// flavor_text: Yes, yes, everything will be ready. Just make sure you do your part.

export default class GastonDespicableDealer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '10_URS',
            internalName: 'gaston_despicable dealer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[DUBIOUS RECRUITMENT] <EXERT> — You pay 2 less for the next character you play this turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'discount the next character played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Character,
                    limit: AbilityLimit.perRound(1),
                    amount: 2,
                }),
            }),
        });
    }
}
