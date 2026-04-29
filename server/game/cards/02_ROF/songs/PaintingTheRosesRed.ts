import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, TargetMode, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 2 or more can to sing this song for free.) Up to 2 chosen characters get -1 this turn. Draw a card.

export default class PaintingTheRosesRed extends SongCard {
    protected override getImplementationId () {
        return {
            id: '30_ROF',
            internalName: 'painting the roses red',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Up to 2 chosen characters get -1 this turn. Draw a card.',
            targetResolver: {
                mode: TargetMode.UpTo,
                numCards: 2,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                })),
            },
            then: {
                title: 'Draw a card.',
                immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 }),
            },
        });
    }
}
