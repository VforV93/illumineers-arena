import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Rush (This character can challenge the turn they're played.) CLEAN THIS, CLEAN THAT When you play this character, you may shuffle all Broom cards from your discard into your deck.
// flavor_text: Super-speedy tidiness.

export default class MagicBroomSwiftCleaner extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '45_INK',
            internalName: 'magic broom_swift cleaner',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[CLEAN THIS, CLEAN THAT] When you play this character, you may shuffle all Broom cards from your discard into your deck.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                const broomCards = context.player.getDiscardCards({
                    condition: (c) => c.hasName('Magic Broom') || c.hasSomeSubtype(Subtype.Broom),
                });
                if (broomCards.length === 0) {
                    return [AbilityHelper.immediateEffects.noAction()];
                }
                return [AbilityHelper.immediateEffects.moveToBottomOfDeck({ target: broomCards, shuffle: true })];
            }),
        });
    }
}
