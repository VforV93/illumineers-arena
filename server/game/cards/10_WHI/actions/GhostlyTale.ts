import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class GhostlyTale extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '132_WHI',
            internalName: 'ghostly tale',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Exert all opposing characters with 2 <WILLPOWER> or less.',
            immediateEffect: AbilityHelper.immediateEffects.exert((context) => ({
                target: context.player.opponent.getPlayCharacters({
                    arena: ZoneName.Character,
                    condition: (card) => card.isCharacter() && card.getWillpower() <= 2
                })
            }))
        });
    }
}
