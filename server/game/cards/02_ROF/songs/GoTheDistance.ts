import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 2 or more can to sing this song for free.) Ready chosen damaged character of yours. They can't quest for the rest of this turn. Draw a card.

export default class GoTheDistance extends SongCard {
    protected override getImplementationId () {
        return {
            id: '129_ROF',
            internalName: 'go the distance',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Ready chosen damaged character of yours. They can\'t quest for the rest of this turn. Draw a card.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.damage > 0,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.ready((context) => ({ target: context.target })),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                    })),
                ]),
            },
            then: {
                title: 'Draw a card.',
                immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
            },
        });
    }
}
