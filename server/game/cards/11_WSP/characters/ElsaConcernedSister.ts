import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ElsaConcernedSister extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '125_WSP',
            internalName: 'elsa_concerned sister',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[CLEAR THE WAY] When you play this character, you pay 2 <INK_COST> less for the next location you play this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'discount the next location played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Location,
                    limit: AbilityLimit.perRound(1),
                    amount: 2
                })
            })
        });
    }
}