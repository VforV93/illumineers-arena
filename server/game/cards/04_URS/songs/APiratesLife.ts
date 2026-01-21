import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { GainLoreType } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class APiratesLife extends SongCard {
    protected override getImplementationId () {
        return {
            id: '128_URS',
            internalName: 'a pirate\'s life',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Each opponent loses 2 lore. You gain 2 lore.',
            immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                AbilityHelper.immediateEffects.gainLore((context) => ({
                    loreAmount: -2,
                    type: GainLoreType.Other,
                    target: context.player.opponent
                })),
                AbilityHelper.immediateEffects.gainLore({
                    loreAmount: 2,
                    type: GainLoreType.Other
                })
            ])
        });
    }
}

