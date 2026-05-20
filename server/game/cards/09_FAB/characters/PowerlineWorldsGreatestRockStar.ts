import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, PlayType, TargetMode } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PowerlineWorldsGreatestRockStar extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '110_FAB',
            internalName: 'powerline_world\'s greatest rock star',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[MASH-UP] Once during your turn, whenever this character sings a song, look at the top 4 cards of your deck. You may reveal a song card with cost 9 or less and play it for free. Put the rest on the bottom of your deck in any order.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCardPlayed: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.card.controller === context.source.controller &&
                    event.card.isSong() &&
                    (event.playType === PlayType.PlayFromHandSing || event.playType === PlayType.PlayFromHandSingTogether) &&
                    event.context?.targets?.cost === context.source // check this if it makes sense
            },
            immediateEffect: AbilityHelper.immediateEffects.deckSearch({
                targetMode: TargetMode.UpTo,
                canChooseFewer: true,
                revealSelected: true,
                selectCount: 1,
                searchCount: 4,
                cardCondition: (card) => card.isSong() && card.hasCost() && card.cost <= 9,
                selectedCardsImmediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                    playAsType: CardType.Song,
                    adjustCost: {
                        costAdjustType: CostAdjustType.Free
                    }
                }),
                orderRemainingCards: true,
            })
        });
    }
}
