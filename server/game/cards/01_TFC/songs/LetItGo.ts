import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class LetItGo extends SongCard {
    protected override getImplementationId () {
        return {
            id: '163_TFC',
            internalName: 'let it go',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Put chosen character into their player\'s inkwell facedown and exerted.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.inkCard()
            }
        });
    }
}
