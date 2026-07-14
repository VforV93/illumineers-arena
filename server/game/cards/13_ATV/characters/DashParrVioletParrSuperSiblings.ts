import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Combo Shift> 6 {I} (You may pay 6 {I} to play this on top of one of your characters named Dash Parr, one named Violet Parr, or one of each.) <Evasive>, <Resist> +1 \Incredible Tactics\ Whenever this character quests or challenges, draw a card for each card under them.

export default class DashParrVioletParrSuperSiblings extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '133_ATV',
            internalName: 'dash parr & violet parr_super siblings',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[Incredible Tactics] Whenever this character quests, draw a card for each card under them.',
            immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({ amount: context.source.getCardsUnder().length })),
        });

        registrar.addTriggeredAbility({
            title: '[Incredible Tactics] Whenever this character challenges, draw a card for each card under them.',
            when: {
                onAttackDeclared: (event, context) => event.attack.attacker === context.source,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw((context) => ({ amount: context.source.getCardsUnder().length })),
        });
    }
}
