import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { AbilityRestriction, CardType, TargetMode, ZoneName } from '../../../core/Constants';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 4 or more can {E} to sing this song for free.) Up to 2 chosen characters can't quest until the start of your next turn. Draw a card.

export default class StrangeThings extends SongCard {
    protected override getImplementationId () {
        return {
            id: '95_WIL',
            internalName: 'strange things',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Up to 2 chosen characters can\'t quest until the start of your next turn. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
                AbilityHelper.immediateEffects.selectCard({
                    mode: TargetMode.UpTo,
                    numCards: 2,
                    cardTypeFilter: CardType.Character,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                        targetPlayer: context.player,
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                    })),
                }),
            ]),
        });
    }
}
