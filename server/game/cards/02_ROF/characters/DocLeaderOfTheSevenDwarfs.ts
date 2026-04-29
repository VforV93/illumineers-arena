import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SHARE AND SHARE ALIKE Whenever this character quests, you pay 1 less for the next character you play this turn.
// flavor_text: He's in charge of this outfit.

export default class DocLeaderOfTheSevenDwarfs extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '5_ROF',
            internalName: 'doc_leader of the seven dwarfs',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[SHARE AND SHARE ALIKE] Whenever this character quests, you pay 1 less for the next character you play this turn.',
            immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                ongoingEffectDescription: 'discount the next character played by',
                ongoingEffectTargetDescription: 'them',
                effect: AbilityHelper.ongoingEffects.decreaseCost({
                    cardTypeFilter: CardType.Character,
                    limit: AbilityLimit.perRound(1),
                    amount: 1,
                }),
            }),
        });
    }
}
