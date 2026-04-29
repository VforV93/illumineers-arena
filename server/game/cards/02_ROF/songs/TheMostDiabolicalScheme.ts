import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 3 or more can to sing this song for free.) Banish chosen Villain of yours to banish chosen character.
// flavor_text: Now comes the real tour de force Tricky and wicked, of course

export default class TheMostDiabolicalScheme extends SongCard {
    protected override getImplementationId () {
        return {
            id: '131_ROF',
            internalName: 'the most diabolical scheme',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Banish chosen Villain of yours to banish chosen character.',
            cost: AbilityHelper.costs.defeat({
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Villain),
            }),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}
