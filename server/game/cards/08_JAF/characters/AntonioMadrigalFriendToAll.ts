import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { PlayType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: OF COURSE THEY CAN COME Once during your turn, whenever one of your characters sings a song, you may search your deck for a character card with cost 3 or less and reveal that card to all players. Put that card into your hand and shuffle your deck.
export default class AntonioMadrigalFriendToAll extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '5_JAF',
            internalName: 'antonio madrigal_friend to all',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[OF COURSE THEY CAN COME] Once during your turn, whenever one of your characters sings a song, you may search your deck for a character card with cost 3 or less and reveal that card to all players. Put that card into your hand and shuffle your deck.',
            optional: true,
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isSong() &&
                    event.card.controller === context.source.controller &&
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    (event.playType === PlayType.PlayFromHandSing || event.playType === PlayType.PlayFromHandSingTogether),
            },
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                cardCondition: (card) => card.isCharacter() && card.cost <= 3,
                revealSelected: true,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.moveSpecificCard(),
                shuffleWhenDone: true,
            }),
        });
    }
}
