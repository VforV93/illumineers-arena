import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: GLAD YOU'RE HERE! Whenever this character quests, you pay 3 less for the next character you play this turn.
// flavor_text: Come on in—there's lots to explore.

export default class MickeyMouseFriendlyFace extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '13_ROF',
            internalName: 'mickey mouse_friendly face',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[GLAD YOU\'RE HERE!] Whenever this character quests, you pay 3 less for the next character you play this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'discount the next character played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Character,
                    limit: AbilityLimit.perRound(1),
                    amount: 3,
                }),
            }),
        });
    }
}
