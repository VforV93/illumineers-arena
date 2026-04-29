import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TELEKINESIS — Return chosen item with cost equal to or less than this character's to its player's hand.
// flavor_text: Do you know what I call this? A good start!

export default class MagicaDeSpellThievingSorceress extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '50_INK',
            internalName: 'magica de spell_thieving sorceress',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[TELEKINESIS] — Return chosen item with cost equal to or less than this character\'s strength to its player\'s hand.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Item,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Item,
                cardCondition: (card, context) =>
                    card.hasCost() && card.cost <= context.source.getStrength(),
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
        });
    }
}
