import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Let's Ride\ If you have a character named Woody or Jessie in play, you pay 1 {I} less to play this character.
// flavor_text: "Whoo-whee, Bullseye! You're muddier than a pig at suppertime! Now come on outta there." —Jessie

export default class BullseyeLoyalHorse extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '17_WIL',
            internalName: 'bullseye_loyal horse',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[Let\'s Ride] If you have a character named Woody or Jessie in play, you pay 1 less to play this character.',
            condition: (context) =>
                context.player.hasCardInPlayWithTitle('Woody', CardType.Character) ||
                context.player.hasCardInPlayWithTitle('Jessie', CardType.Character),
            amount: 1,
        });
    }
}
