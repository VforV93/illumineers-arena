import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \The Vine Provides\ Whenever one of your Floodborn characters quests, you may draw a card, then choose and discard a card.
// flavor_text: "Wait, that's not an Aladdin glimmer—that's a vineling replica!" —Shanzay, an Illumineer

export default class AladdinCreatedByTheVine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '177_ATV',
            internalName: 'aladdin_created by the vine',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[The Vine Provides] Whenever one of your Floodborn characters quests, you may draw a card, then choose and discard a card.',
            optional: true,
            when: {
                onQuest: (event, context) => event.card?.isCharacter() && event.card.hasSomeSubtype(Subtype.Floodborn) && event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.draw({ amount: 1 }),
                AbilityHelper.immediateEffects.discardCardsFromOwnHand({ target: context.player, amount: 1 }),
            ]),
        });
    }
}
