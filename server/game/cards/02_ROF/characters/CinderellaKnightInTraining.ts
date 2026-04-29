import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HAVE COURAGE When you play this character, you may draw a card, then choose and discard a card.
// flavor_text: She's always had the heart of a champion—now she'll have the skills, too.

export default class CinderellaKnightInTraining extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '176_ROF',
            internalName: 'cinderella_knight in training',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[HAVE COURAGE] When you play this character, you may draw a card, then choose and discard a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
            ifYouDo: () => ({
                title: 'Choose and discard a card.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((ctx) => ({
                    target: ctx.player,
                    amount: 1,
                })),
            }),
        });
    }
}
