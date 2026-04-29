import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: NURSEMAID Whenever you play a Floodborn character, you may remove all damage from chosen character.
// flavor_text: Children are a dog's best friend.

export default class NanaDarlingFamilyPet extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '17_ROF',
            internalName: 'nana_darling family pet',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[NURSEMAID] Whenever you play a Floodborn character, you may remove all damage from chosen character.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller &&
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Floodborn),
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.heal((context) => ({
                    target: context.target,
                    amount: context.target.damage,
                    isRemoving: true,
                })),
            },
        });
    }
}
