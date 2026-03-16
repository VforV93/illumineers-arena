import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THAT'S QUITE ENOUGH — Return chosen damaged character to their player's hand. Then, each opponent discards a card at random.

export default class LadyTremaineBitterlyJealous extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '115_ARI',
            internalName: 'lady tremaine_bitterly jealous',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[THAT\'S QUITE ENOUGH] <EXERT> — Return chosen damaged character to their player\'s hand. Then, each opponent discards a card at random.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card) => card.isCharacter() && (card.damage ?? 0) > 0,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            },
            then: {
                title: 'Each opponent discards a card at random.',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((ctx) => ({
                    target: ctx.player.opponent,
                    amount: 1,
                    random: true
                }))
            }
        });
    }
}
