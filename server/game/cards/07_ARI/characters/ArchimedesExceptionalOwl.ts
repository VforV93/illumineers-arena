import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: MORE TO LEARN Whenever an opponent chooses this character for an action or ability, you may draw a card.
// flavor_text: Archazia's library was a treasure trove of knowledge even for such an educated owl.

export default class ArchimedesExceptionalOwl extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '76_ARI',
            internalName: 'archimedes_exceptional owl',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[MORE TO LEARN] Whenever an opponent chooses this character for an action or ability, you may draw a card.',
            optional: true,
            when: {
                onCardTarget: (event, context) =>
                    event.playerChoseTarget === true &&
                    event.card === context.source &&
                    event.source.isCard() &&
                    event.source.owner === context.source.owner.opponent
            },
            immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 1 })
        });
    }
}
