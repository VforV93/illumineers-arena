import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { Subtype, TargetMode } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class TelevisionSet extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '178_JAF',
            internalName: 'television set',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[IS IT ON YET?] <EXERT>, 1 <INK_COST> — Look at the top card of your deck. If it\'s a Puppy character card, you may reveal it and put it into your hand. Otherwise, put it on the bottom of your deck.',
            cost: [AbilityHelper.costs.exhaustSelf(), AbilityHelper.costs.abilityActivationResourceCost(1)],
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.Single,
                revealSelected: true,
                searchCount: 1,
                selectCount: 1,
                activePromptTitle: 'Select a Puppy to reveal and put into your hand',
                cardCondition: (card) => card.isCharacter() && card.hasSomeSubtype(Subtype.Puppy),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard()
            }),
        });
    }
}
