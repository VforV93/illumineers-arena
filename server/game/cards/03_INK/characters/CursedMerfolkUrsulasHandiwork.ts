import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class CursedMerfolkUrsulasHandiwork extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '70_INK',
            internalName: 'cursed merfolk_ursula\'s handiwork'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[POOR SOULS] Whenever this character is challenged, each opponent chooses and discards a card.',
            when: {
                onAttackDeclared: (event, context) => event.attack.targets.includes(context.source)
            },
            immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                target: context.player.opponent,
                amount: 1
            }))
        });
    }
}