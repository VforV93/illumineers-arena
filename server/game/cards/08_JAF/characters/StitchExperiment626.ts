import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class StitchExperiment626 extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '166_JAF',
            internalName: 'stitch_experiment 626',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        // SO NAUGHTY - When you play this character, each opponent puts the top card of their deck into their inkwell facedown and exerted.
        registrar.addWhenPlayedAbility({
            title: '[SO NAUGHTY] When you play this character, each opponent puts the top card of their deck into their inkwell facedown and exerted.',
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({
                target: context.player.opponent.getTopCardOfDeck()
            }))
        });

        // STEALTH MODE - At the start of your turn, if this card is in your discard, you may choose and discard a card with inkable to play this character for free and he enters play exerted.
        registrar.addTriggeredAbility({
            title: '[STEALTH MODE] At the start of your turn, if this card is in your discard, you may choose and discard a card with <INK_CONVERTIBLE> to play this character for free and he enters play exerted.',
            when: {
                onSetPhase: (event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            optional: true,
            cost: AbilityHelper.costs.discardCardFromOwnHand({
                cardCondition: (card) => card.inkable
            }),
            immediateEffect: AbilityHelper.immediateEffects.playCardFromOutOfPlay({
                playAsType: CardType.Character,
                entersExerted: true,
                adjustCost: {
                    costAdjustType: CostAdjustType.Free
                }
            }),
            zoneFilter: ZoneName.Discard
        });
    }
}
