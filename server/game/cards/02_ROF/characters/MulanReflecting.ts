import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 2 (You may pay 2 to play this on top of one of your characters named Mulan.) HONOR TO THE ANCESTORS Whenever this character quests, you may reveal the top card of your deck. If it's a song card, you may play it for free. Otherwise, put it on the top of your deck.
// TODO: play-from-reveal requires playCardFromOutOfPlay with playAsType — free-play branch not implemented; currently reveals and puts back on top

export default class MulanReflecting extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '16_ROF',
            internalName: 'mulan_reflecting',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[HONOR TO THE ANCESTORS] Whenever this character quests, you may reveal the top card of your deck. If it\'s a song card, you may play it for free. Otherwise, put it on the top of your deck.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const topCard = context.player.getTopCardOfDeck();
                if (!topCard) {
                    return [AbilityHelper.immediateEffects.noAction()];
                }
                return [
                    AbilityHelper.immediateEffects.reveal({ target: topCard }),
                    AbilityHelper.immediateEffects.moveToTopOfDeck({ target: topCard }),
                ];
            }),
        });
    }
}
