import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

export default class Winterspell extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '199_WSP',
            internalName: 'winterspell',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen location of yours can\'t be challenged until the start of your next turn. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Chosen location of yours can\'t be challenged until the start of your next turn']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Chosen location of yours can\'t be challenged until the start of your next turn.',
                        cardTypeFilter: CardType.Location,
                        controller: RelativePlayer.Self,
                        zoneFilter: ZoneName.Location,
                        immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                            effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.BeAttacked })
                        })
                    })
                })
            })
        });
    }
}