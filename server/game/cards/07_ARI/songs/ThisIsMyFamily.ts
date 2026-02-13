import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { GainLoreType } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class ThisIsMyFamily extends SongCard {
    protected override getImplementationId () {
        return {
            id: '81_ARI',
            internalName: 'this is my family',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Gain 1 lore. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw(),
                AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other })
            ])
        });
    }
}
