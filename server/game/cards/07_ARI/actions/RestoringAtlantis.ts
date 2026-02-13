import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityRestriction } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class RestoringAtlantis extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '201_ARI',
            internalName: 'restoring atlantis',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Your characters can\'t be challenged until the start of your next turn.',
            immediateEffect: AbilityHelper.immediateEffects.playerLastingEffectUntilStartOfNextTurn((context) => ({
                target: context.player.opponent,
                effect: AbilityHelper.ongoingEffects.playerCannot({ cannot: AbilityRestriction.Attack })
            }))
        });
    }
}
