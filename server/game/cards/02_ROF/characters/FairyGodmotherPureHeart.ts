import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: JUST LEAVE IT TO ME Whenever you play a character named Cinderella, you may exert chosen character.
// flavor_text: We'll have to hurry, because even miracles take a little time.

export default class FairyGodmotherPureHeart extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '42_ROF',
            internalName: 'fairy godmother_pure heart',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[JUST LEAVE IT TO ME] Whenever you play a character named Cinderella, you may exert chosen character.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card.isCharacter() &&
                    event.card.hasName('Cinderella'),
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            },
        });
    }
}
