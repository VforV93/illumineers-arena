import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Resist> +1 (Damage dealt to this character is reduced by 1.) \Pickup!\ Once during your turn, you may pay 1 {I} to draw a card, then choose and discard a card.
// flavor_text: "You want that extra crispy?"

export default class KronkMeatHutCook extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '191_ATV',
            internalName: 'kronk_meat hut cook',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[Pickup!] Once during your turn, you may pay 1 <INK_COST> to draw a card, then choose and discard a card.',
            limit: this.game.abilityLimit.perRound(1),
            cost: [AbilityHelper.costs.abilityActivationResourceCost(1)],
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
                AbilityHelper.immediateEffects.discardCardsFromOwnHand({ target: context.player, amount: 1 }),
            ]),
        });
    }
}
