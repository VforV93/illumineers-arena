import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, ZoneName, WildcardZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Choose one: • Deal 2 damage to chosen character. • Banish chosen item.
// flavor_text: This is not going to end well. —Pleakley

export default class HotPotato extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '195_AZS',
            internalName: 'hot potato',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Choose one: • Deal 2 damage to chosen character. • Banish chosen item.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Deal 2 damage to chosen character']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Deal 2 damage to chosen character.',
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 })
                    }),
                    ['Banish chosen item']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Banish chosen item.',
                        cardTypeFilter: CardType.Item,
                        zoneFilter: WildcardZoneName.AnyPlay,
                        immediateEffect: AbilityHelper.immediateEffects.defeat()
                    })
                })
            })
        });
    }
}
