import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: GUESS WHAT? When you play this character, you may draw a card, then choose and discard a card.
// flavor_text: I'm gonna be the best king the Pride Lands have ever seen!

export default class SimbaFutureKing extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '188_TFC',
            internalName: 'simba_future king',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[GUESS WHAT?] When you play this character, you may draw a card, then choose and discard a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.draw(),
            ifYouDo: () => ({
                title: 'Choose and discard a card.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player,
                    amount: 1,
                })),
            }),
        });
    }
}
