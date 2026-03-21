import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TINKER Whenever this character quests, you pay 1 less for the next item you play this turn.
export default class BelleInventiveEngineer extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '141_TFC',
            internalName: 'belle_inventive engineer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[TINKER] Whenever this character quests, you pay 1 less for the next item you play this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'discount the next item played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Item,
                    limit: AbilityLimit.perRound(1),
                    amount: 1,
                }),
            }),
        });
    }
}
