import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: How Do You Do? You pay 1 less to play Seven Dwarfs characters.
// flavor_text: Nothing says 'hello' better than a fresh-baked pie.

export default class SnowWhiteUnexpectedHouseguest extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '24_ROF',
            internalName: 'snow white_unexpected houseguest',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[HOW DO YOU DO?] You pay 1 less to play Seven Dwarfs characters.',
            targetController: RelativePlayer.Self,
            ongoingEffect: AbilityHelper.ongoingEffects.decreaseCost({
                cardTypeFilter: CardType.Character,
                match: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Seven_Dwarfs),
                amount: 1,
            }),
        });
    }
}
