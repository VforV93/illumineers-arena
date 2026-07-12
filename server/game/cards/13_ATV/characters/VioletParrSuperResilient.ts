import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Shift> 3 {I} (You may pay 3 {I} to play this on top of one of your characters named Violet Parr.) <Resist> +1 (Damage dealt to this character is reduced by 1.) \Heroic Synergy\ Whenever you play this or another Hero character, you may draw a card, then choose and discard a card.

export default class VioletParrSuperResilient extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '176_ATV',
            internalName: 'violet parr_super resilient',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[Heroic Synergy] Whenever you play this or another Hero character, you may draw a card, then choose and discard a card.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isCharacter() &&
                    event.card.hasSomeSubtype(Subtype.Hero) &&
                    event.player === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
                AbilityHelper.immediateEffects.discardCardsFromOwnHand({ target: context.player, amount: 1 }),
            ]),
        });
    }
}
