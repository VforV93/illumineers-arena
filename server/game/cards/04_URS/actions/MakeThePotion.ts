import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Choose one: • Banish chosen item. • Deal 2 damage to chosen damaged character.
export default class MakeThePotion extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '94_URS',
            internalName: 'make the potion',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Choose one: • Banish chosen item. • Deal 2 damage to chosen damaged character.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Banish chosen item']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Banish chosen item.',
                        cardTypeFilter: CardType.Item,
                        controller: WildcardRelativePlayer.Any,
                        zoneFilter: ZoneName.Item,
                        immediateEffect: AbilityHelper.immediateEffects.defeat(),
                    }),
                    ['Deal 2 damage to chosen damaged character']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Deal 2 damage to chosen damaged character.',
                        cardTypeFilter: CardType.Character,
                        controller: WildcardRelativePlayer.Any,
                        zoneFilter: ZoneName.Character,
                        cardCondition: (card) => card.isCharacter() && card.damage > 0,
                        immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2 }),
                    }),
                }),
            }),
        });
    }
}
