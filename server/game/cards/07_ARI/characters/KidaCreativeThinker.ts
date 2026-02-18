import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { TargetMode } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class KidaCreativeThinker extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '164_ARI',
            internalName: 'kida_creative thinker'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[KEY TO THE PUZZLE] <EXERT> — Look at the top 2 cards of your deck. Put one into your inkwell facedown and exerted and the other on the top of your deck.',
            cost: AbilityHelper.costs.exhaustSelf(),
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.Single,
                revealSelected: false,
                selectCount: 1,
                searchCount: 2,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.inkCard(),
                remainingCardsImmediateEffect: AbilityHelper.immediateEffects.moveToTopOfDeck({}),
                message: '{0} puts a card into their inkwell and puts the other on top of their deck',
                messageArgs: (context) => [context.player]
            })
        });
    }
}
