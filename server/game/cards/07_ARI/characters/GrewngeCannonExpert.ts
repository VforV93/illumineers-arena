import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class GrewngeCannonExpert extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '86_ARI',
            internalName: 'grewnge_cannon expert',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[RAPID FIRE] Whenever this character quests, you pay 1 less for the next action you play this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'pay 1 less for the next action',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Action,
                    limit: AbilityLimit.perRound(1),
                    amount: 1
                })
            })
        });
    }
}
