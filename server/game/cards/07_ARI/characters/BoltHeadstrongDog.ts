import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BoltHeadstrongDog extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '184_ARI',
            internalName: 'bolt_headstrong dog'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[THERE\'S NO TURNING BACK] Whenever this character quests, if he has no damage, you may draw a card, then choose and discard a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.source.damage === 0,
                onTrue: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.draw(),
                    AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                        target: context.player,
                        amount: 1
                    }))
                ]),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}
