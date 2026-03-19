import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityRestriction, CardType, Subtype, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class PrepareYourBot extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '165_AZS',
            internalName: 'prepare your bot',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Choose one: • Ready chosen item. • Ready chosen Robot character. They can\'t quest for the rest of this turn.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Ready chosen item']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Ready chosen item.',
                        cardTypeFilter: CardType.Item,
                        zoneFilter: ZoneName.Item,
                        immediateEffect: AbilityHelper.immediateEffects.ready(),
                    }),
                    ['Ready chosen Robot character']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Ready chosen Robot character.',
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        cardCondition: (card) => card.hasSomeSubtype(Subtype.Robot),
                        immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                            AbilityHelper.immediateEffects.ready(),
                            AbilityHelper.immediateEffects.forThisTurnCardEffect({
                                effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                            }),
                        ]),
                    }),
                }),
            }),
        });
    }
}
