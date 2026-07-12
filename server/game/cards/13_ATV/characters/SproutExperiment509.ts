import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Resist> +1 (Damage dealt to this character is reduced by 1.) \Botanical Evil\ When you play this character, you may choose and discard an Alien character card or a location card from your hand. If you do, deal 2 damage to chosen character.

export default class SproutExperiment509 extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '179_ATV',
            internalName: 'sprout_experiment 509',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Botanical Evil] When you play this character, you may choose and discard an Alien character card or a location card from your hand. If you do, deal 2 damage to chosen character.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.selectCard({
                zoneFilter: ZoneName.Hand,
                controller: RelativePlayer.Self,
                cardCondition: (card) => (card.isCharacter() && card.hasSomeSubtype(Subtype.Alien)) || card.isLocation(),
                immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
            }),
            ifYouDo: () => ({
                title: 'Deal 2 damage to chosen character.',
                immediateEffect: AbilityHelper.immediateEffects.selectCard({
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: WildcardRelativePlayer.Any,
                    immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 }),
                }),
            }),
        });
    }
}
