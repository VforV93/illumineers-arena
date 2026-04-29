import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 1 or more can to play this song for free.) Chosen character of yours gets +2 this turn. They may move to a location for free.
// flavor_text: I would go most anywhere To feel like I belong

export default class IWillFindMyWay extends SongCard {
    protected override getImplementationId () {
        return {
            id: '95_INK',
            internalName: 'i will find my way',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Chosen character of yours gets +2 this turn. They may move to a location for free.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                })),
            },
            ifYouDo: (ifYouDoContext) => ({
                title: 'They may move to a location for free.',
                immediateEffect: AbilityHelper.immediateEffects.optional({
                    title: 'Move to a location for free?',
                    playerChoosingOptional: RelativePlayer.Self,
                    innerSystem: AbilityHelper.immediateEffects.selectCard({
                        cardTypeFilter: CardType.Location,
                        zoneFilter: ZoneName.Location,
                        controller: RelativePlayer.Self,
                        immediateEffect: AbilityHelper.immediateEffects.moveToLocation({
                            ignoreMoveCost: true,
                            charactersToMove: ifYouDoContext.target,
                        }),
                    }),
                }),
            }),
        });
    }
}
