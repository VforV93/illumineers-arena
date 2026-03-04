// rules_text: IN DISGUISE Whenever this character quests, you pay 2 less for the next action you play this turn.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class IagoFakeFlamingo extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '79_SSK',
            internalName: 'iago_fake flamingo',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[IN DISGUISE] Whenever this character quests, you pay 2 less for the next action you play this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'discount the next action played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Action,
                    limit: AbilityLimit.perRound(1),
                    amount: 2,
                }),
            }),
        });
    }
}
