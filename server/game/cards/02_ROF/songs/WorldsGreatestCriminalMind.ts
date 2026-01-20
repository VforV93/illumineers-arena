import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class WorldsGreatestCriminalMind extends SongCard {
    protected override getImplementationId () {
        return {
            id: '31_ROF',
            internalName: 'world\'s greatest criminal mind',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Banish chosen character with 5 <STRENGTH> or more.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.getStrength() >= 5,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
