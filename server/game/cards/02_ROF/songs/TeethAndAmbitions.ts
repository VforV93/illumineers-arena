import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 2 or more can to sing this song for free.) Deal 2 damage to chosen character of yours to deal 2 damage to another chosen character.
// flavor_text: Of course, quid pro quo, you're expected To take certain duties on board

export default class TeethAndAmbitions extends SongCard {
    protected override getImplementationId () {
        return {
            id: '130_ROF',
            internalName: 'teeth and ambitions',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Deal 2 damage to chosen character of yours to deal 2 damage to another chosen character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 }),
            },
            then: (context) => ({
                title: 'Deal 2 damage to another chosen character.',
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    controller: WildcardRelativePlayer.Any,
                    cardCondition: (card) => card.uuid !== context.target?.uuid,
                    immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 }),
                },
            }),
        });
    }
}
