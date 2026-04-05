import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I WANT MORE Whenever you play a song, you may draw a card, then choose and discard a card.
export default class ArielDeterminedMermaid extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '174_URS',
            internalName: 'ariel_determined mermaid',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[I WANT MORE] Whenever you play a song, you may draw a card, then choose and discard a card.',
            optional: true,
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller && event.card.isSong(),
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.draw(),
                AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player,
                    amount: 1,
                })),
            ]),
        });
    }
}
