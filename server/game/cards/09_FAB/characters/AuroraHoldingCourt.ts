import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, Subtype } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class AuroraHoldingCourt extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '6_FAB',
            internalName: 'aurora_holding court'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[ROYAL WELCOME] Whenever this character quests, you pay 1 <INK_COST> less for the next Princess or Queen character you play this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'discount the next Princess or Queen played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Character,
                    match: (card) => card.hasSomeSubtype([Subtype.Princess, Subtype.Queen]),
                    limit: AbilityLimit.perRound(1),
                    amount: 1
                })
            })
        });
    }
}
