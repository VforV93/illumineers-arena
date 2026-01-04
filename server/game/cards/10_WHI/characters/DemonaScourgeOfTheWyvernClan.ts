import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction } from '../../../core/Constants';

export default class DemonaScourgeOfTheWyvernClan extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '55_WHI',
            internalName: 'demona_scourge of the wyvern clan',
        };
    }

    public override setupCardAbilities() {
        this.addWhenPlayedAbility({
            title: '[AD SAXUM COMMUTATE] When you play this character, exert all opposing characters. Then, each player with fewer than 3 cards in their hand draws until they have 3. STONE BY DAY If you have 3 or more cards in your hand, this character can\'t ready.',
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.exert((context) => ({ target: context.player.opponent.filterCardsInPlay((card) => card.isCharacter()) })),
                AbilityHelper.immediateEffects.draw((context) => ({ target: context.player, amount: Math.max(0, 3 - context.player.hand.length) })),
                AbilityHelper.immediateEffects.draw((context) => ({ target: context.player.opponent, amount: Math.max(0, 3 - context.player.opponent.hand.length) }))
            ])
        });

        this.addConstantAbility({
            title: '[STONE BY DAY] If you have 3 or more cards in your hand, this character can\'t ready.',
            matchTarget: (card, context) => card === context.source && card.owner.hand.length >= 3,
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.Ready
            })
        });
    }
}