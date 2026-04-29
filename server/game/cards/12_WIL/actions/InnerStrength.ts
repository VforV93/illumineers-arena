import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Chosen character gets +1 {S} this turn. Draw a card.

export default class InnerStrength extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '129_WIL',
            internalName: 'inner strength',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen character gets +1 <STRENGTH> this turn. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                    ['Chosen character gets +1 <STRENGTH> this turn']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Chosen character gets +1 <STRENGTH> this turn.',
                        cardTypeFilter: CardType.Character,
                        controller: WildcardRelativePlayer.Any,
                        zoneFilter: WildcardZoneName.AnyPlay,
                        immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                            target: context.target,
                            effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                        })),
                    }),
                }),
            }),
        });
    }
}
