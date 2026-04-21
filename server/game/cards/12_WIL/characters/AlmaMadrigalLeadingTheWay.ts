import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Protecting the Family\ When you play this character, if you have another Madrigal character in play, you may exert chosen opposing character.
// flavor_text: "In our darkest moment, we were given a miracle."

export default class AlmaMadrigalLeadingTheWay extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '36_WIL',
            internalName: 'alma madrigal_leading the way',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Protecting the Family] When you play this character, if you have another Madrigal character in play, you may exert chosen opposing character.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => context.player.getPlayCharacters({ condition: (card) => card !== context.source && card.hasSomeSubtype(Subtype.Madrigal) }).length > 0,
                onTrue: AbilityHelper.immediateEffects.selectCard({
                    activePromptTitle: 'Exert chosen opposing character.',
                    canChooseNoCards: true,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: RelativePlayer.Opponent,
                    immediateEffect: AbilityHelper.immediateEffects.exert(),
                }),

                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
