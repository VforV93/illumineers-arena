import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Rejuvenating Flourish\ {E} — Remove up to 2 damage from chosen character. If there's a card under that character, they gain <Resist> +1 until the start of your next turn. (Damage dealt to them is reduced by 1.)

export default class HanaSInkcaster extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '171_ATV',
            internalName: 'hana\'s inkcaster',
        };
    }

    public override setupCardAbilities (registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[Rejuvenating Flourish] <EXERT> — Remove up to 2 damage from chosen character. If there\'s a card under that character, they gain Resist +1 until the start of your next turn.',
            cost: [AbilityHelper.costs.exhaustSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                    AbilityHelper.immediateEffects.heal({ amount: 2, target: context.target }),
                    AbilityHelper.immediateEffects.conditional({
                        condition: () => context.target.getCardsUnder().length > 0,
                        onTrue: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                            target: context.target,
                            effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
                        }),
                        onFalse: AbilityHelper.immediateEffects.noAction(),
                    }),
                ]),
            },
        });
    }
}
