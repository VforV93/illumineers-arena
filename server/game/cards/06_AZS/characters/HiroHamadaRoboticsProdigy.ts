import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class HiroHamadaRoboticsProdigy extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '145_AZS',
            internalName: 'hiro hamada_robotics prodigy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[SWEET TECH] <EXERT>, 2 <INK_COST> — Search your deck for an item card or a Robot character card and reveal it to all players. Shuffle your deck and put that card on top of it.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(2),
            ],
            immediateEffect: AbilityHelper.immediateEffects.entireDeckSearch({
                cardCondition: (card) => card.isItem() || (card.isCharacter() && card.hasSomeSubtype(Subtype.Robot)),
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
                shuffleWhenDone: true,
            }),
        });
    }
}
