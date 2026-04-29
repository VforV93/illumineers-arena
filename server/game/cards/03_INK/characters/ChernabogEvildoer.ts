import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THE POWER OF EVIL For each character card in your discard, you pay 1 less to play this character. SUMMON THE SPIRITS When you play this character, shuffle all character cards from your discard into your deck.
// flavor_text: Darkness calls to minions everywhere.

export default class ChernabogEvildoer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '3_INK',
            internalName: 'chernabog_evildoer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[THE POWER OF EVIL] For each character card in your discard, you pay 1 less to play this character.',
            amount: (_card, player) => player.getDiscardCards({ condition: (c) => c.isCharacter() }).length,
        });

        registrar.addWhenPlayedAbility({
            title: '[SUMMON THE SPIRITS] When you play this character, shuffle all character cards from your discard into your deck.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const charCards = context.player.getDiscardCards({ condition: (c) => c.isCharacter() });
                if (charCards.length === 0) {
                    return [AbilityHelper.immediateEffects.noAction()];
                }
                return [AbilityHelper.immediateEffects.moveToBottomOfDeck({ target: charCards, shuffle: true })];
            }),
        });
    }
}
