import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class MagicalManeuvers extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '80_ARI',
            internalName: 'magical maneuvers',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Return chosen character of yours to your hand. Exert chosen character.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Return to hand']: AbilityHelper.immediateEffects.selectCard({
                        controller: RelativePlayer.Self,
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        immediateEffect: AbilityHelper.immediateEffects.returnToHand()
                    }),
                    ['Exert chosen character']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Exert chosen character.',
                        cardTypeFilter: CardType.Character,
                        immediateEffect: AbilityHelper.immediateEffects.exert(),
                    })
                })
            })
        });
    }
}