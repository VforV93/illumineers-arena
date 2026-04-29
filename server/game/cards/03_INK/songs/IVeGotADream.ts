import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { AbilityRestriction, CardType, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 2 or more can to play this song for free.) Ready chosen character of yours at a location. They can't quest for the rest of this turn. Gain lore equal to that location's.
// flavor_text: Tor would like to quit and be a florist Gunther does interior design

export default class IVeGotADream extends SongCard {
    protected override getImplementationId () {
        return {
            id: '129_INK',
            internalName: 'i\'ve got a dream',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Ready chosen character of yours at a location. They can\'t quest for the rest of this turn. Gain lore equal to that location\'s lore value.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                cardCondition: (card) => card.isCharacter() && card.isInAnyLocation(),
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.ready(),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                    })),
                    AbilityHelper.immediateEffects.gainLore((context) => {
                        const character = context.target as any;
                        const location = character?.getLocation?.();
                        const loreAmount = location?.getLore?.() ?? 0;
                        return {
                            loreAmount,
                            type: GainLoreType.Other,
                            target: context.player,
                        };
                    }),
                ]),
            },
        });
    }
}
