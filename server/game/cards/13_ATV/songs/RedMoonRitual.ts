import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: <Sing Together> 7 (Any number of your or your teammates' characters with total cost 7 or more may {E} to sing this song for free.) Banish chosen character.

export default class RedMoonRitual extends SongCard {
    protected override getImplementationId () {
        return {
            id: '134_ATV',
            internalName: 'red moon ritual',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Banish chosen character.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}
