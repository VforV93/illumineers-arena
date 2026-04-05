import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THWART Whenever this character quests, each opponent chooses and discards a card.
export default class DaisyDuckSecretAgent extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '76_ROF',
            internalName: 'daisy duck_secret agent',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[THWART] Whenever this character quests, each opponent chooses and discards a card.',
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: 1,
            })),
        });
    }
}
