import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

// rules_text: (A character with cost 2 or more can to sing this song for free.) Chosen character gets -3 this turn.
// flavor_text: I know you I walked with you once upon a dream

export default class SeldomAllTheySeem extends SongCard {
    protected override getImplementationId () {
        return {
            id: '164_URS',
            internalName: 'seldom all they seem',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Chosen character gets -3 this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -3, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                })),
            },
        });
    }
}
