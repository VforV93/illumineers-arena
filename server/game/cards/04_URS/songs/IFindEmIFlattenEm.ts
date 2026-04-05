import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Banish all items.
export default class IFindEmIFlattenEm extends SongCard {
    protected override getImplementationId() {
        return {
            id: '196_URS',
            internalName: 'i find \'em, i flatten \'em',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Banish all items.',
            immediateEffect: AbilityHelper.immediateEffects.defeat((context) => ({
                target: [
                    ...context.player.getPlayItems(),
                    ...context.player.opponent.getPlayItems(),
                ],
            })),
        });
    }
}
