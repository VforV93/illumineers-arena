import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityPermission, AbilityRestriction } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: FINDING ANSWERS When you play this character, you may draw a card, then choose and discard a card. STONE BY DAY If you have 3 or more cards in your hand, this character can't ready.

export default class HudsonDeterminedReader extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '180_WHI',
            internalName: 'hudson_determined reader',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[FINDING ANSWERS] When you play this character, you may draw a card, then choose and discard a card.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
                AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player,
                    amount: 1
                }))
            ])
        });

        registrar.addConstantAbility({
            title: '[STONE BY DAY] If you have 3 or more cards in your hand, this character can\'t ready.',
            condition: (context) => context.source.owner.hand.length >= 3 && !context.source.owner.hasPermission(AbilityPermission.IgnoreStoneByDay),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.Ready
            })
        });
    }
}
