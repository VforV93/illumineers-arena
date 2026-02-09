import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class KristoffMiningTheRuins extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '159_WHI',
            internalName: 'kristoff_mining the ruins',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[WORTH MINING] Whenever this character quests, if there\'s a card under him, put the top card of your deck into your inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.source.hasCardUnder(),
                onTrue: AbilityHelper.immediateEffects.inkCard((context) => ({
                    target: context.player.getTopCardOfDeck()
                })),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}
