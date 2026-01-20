import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class OneJumpAhead extends SongCard {
    protected override getImplementationId () {
        return {
            id: '164_TFC',
            internalName: 'one jump ahead',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Put the top card of your deck into your inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({ target: context.player.getTopCardOfDeck() }))
        });
    }
}