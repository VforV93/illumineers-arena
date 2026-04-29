import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TAXES SHOULD HURT Whenever you discard a card, you may deal 1 damage to chosen opposing character.
// flavor_text: The thirteenth Rule of Villainy: Take everything you can, but do it with a smile.

export default class SheriffOfNottinghamCorruptOfficial extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '191_INK',
            internalName: 'sheriff of nottingham_corrupt official',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TAXES SHOULD HURT] Whenever you discard a card, you may deal 1 damage to chosen opposing character.',
            when: {
                onCardDiscarded: (event, context) => event.card.controller === context.source.controller,
            },
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 1 }),
            },
        });
    }
}
