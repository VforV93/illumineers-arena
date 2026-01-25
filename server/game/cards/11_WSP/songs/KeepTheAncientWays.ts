import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { AbilityRestriction } from '../../../core/Constants';


import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class KeepTheAncientWays extends SongCard {
    protected override getImplementationId() {
        return {
            id: '196_WSP',
            internalName: 'keep the ancient ways'
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Opponents can\'t play actions or items until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.playerLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.player.opponent,
                effect: [
                    AbilityHelper.ongoingEffects.playerCannot({ cannot: AbilityRestriction.PlayAction }),
                    AbilityHelper.ongoingEffects.playerCannot({ cannot: AbilityRestriction.PlayItem })
                ]
            }))
        });
    }
}
