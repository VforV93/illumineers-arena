import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THIS IS NOT DONE YET During an opponent's turn, whenever one of your Illusion characters is banished, you may return that card to your hand.
// flavor_text: Now that the Hexwell Crown is finally mine, no force in Lorcana can stand against me!

export default class JafarNewlyCrowned extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '51_ARI',
            internalName: 'jafar_newly crowned',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[THIS IS NOT DONE YET] During an opponent\'s turn, whenever one of your Illusion characters is banished, you may return that card to your hand.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    context.game.actionPhaseActivePlayer === context.source.owner.opponent &&
                    event.card.isCharacter() &&
                    event.card.owner === context.source.owner &&
                    event.card.hasSomeSubtype(Subtype.Illusion)
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand((context) => ({
                target: context.event.card
            }))
        });
    }
}
