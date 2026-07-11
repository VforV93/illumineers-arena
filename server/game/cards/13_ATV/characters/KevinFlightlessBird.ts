import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Back to the Nest\ Whenever this character quests, put this card on the top of your deck.

export default class KevinFlightlessBird extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '88_ATV',
            internalName: 'kevin_flightless bird',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Back to the Nest] Whenever this character quests, put this card on the top of your deck.',
            immediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck((context) => ({ target: context.source })),
        });
    }
}
