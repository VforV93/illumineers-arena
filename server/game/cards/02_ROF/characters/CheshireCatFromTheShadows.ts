import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 5 (You may pay 5 to play this on top of one of your characters named Cheshire Cat.) Evasive (Only characters with Evasive can challenge this character.) WICKED SMILE — Banish chosen damaged character.

export default class CheshireCatFromTheShadows extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '75_ROF',
            internalName: 'cheshire cat_from the shadows',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[WICKED SMILE] — Banish chosen damaged character.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card) => card.isCharacter() && card.damage > 0,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}
