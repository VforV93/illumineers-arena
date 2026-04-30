import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: ALL WILL BE SEEN When you play this character, look at the top card of each opponent's deck.
// flavor_text: We know everything. —Lachesis

export default class TheFatesOnlyOneEye extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '89_URS',
            internalName: 'the fates_only one eye',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ALL WILL BE SEEN] When you play this character, look at the top card of each opponent\'s deck.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const topCard = context.player.opponent.getTopCardOfDeck();
                if (!topCard) {
                    return [AbilityHelper.immediateEffects.noAction()];
                }
                return [AbilityHelper.immediateEffects.lookAtAndSelectCard((ctx) => ({
                    target: [topCard],
                    activePromptTitle: 'Top card of opponent\'s deck',
                    maxCards: 0,
                    canChooseFewer: true,
                    immediateEffect: AbilityHelper.immediateEffects.noAction(),
                }))];
            }),
        });
    }
}
