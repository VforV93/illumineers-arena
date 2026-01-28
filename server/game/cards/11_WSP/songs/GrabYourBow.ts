import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, TargetMode, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class GrabYourBow extends SongCard {
    protected override getImplementationId () {
        return {
            id: '131_WSP',
            internalName: 'grab your bow',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Banish up to 2 chosen characters with 2 <STRENGTH> or less.',
            targetResolver: {
                canChooseNoCards: true,
                mode: TargetMode.UpTo,
                numCards: 2,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.getStrength() <= 2,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });
    }
}
