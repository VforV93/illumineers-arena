import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class ScroogesCountingHouseEbenezersOffice extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '134_WSP',
            internalName: 'scrooge\'s counting house_ebenezer\'s office',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[GOOD BUSINESS] This location gets +1 <WILLPOWER> and +1 <LORE> for each card under it.',
            matchTarget: (card, context) => card === context.source && card.isLocation() && card.hasCardUnder(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((card) => {
                const cardsUnderCount = card.numberOfCardsUnder();

                return {
                    strength: 0,
                    willpower: cardsUnderCount,
                    lore: cardsUnderCount,
                    moveCost: 0,
                    singerValue: 0
                };
            })
        });
    }
}
