import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: \Full Power\ {E}, 1 {I} — Chosen character gains <Challenger> +2 this turn. (They get +2 {S} while challenging.) \Clear-Cut\ 2 {I}, Banish this item — Banish chosen Vineling character.

export default class TheWeedwhacker extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '205_ATV',
            internalName: 'the weedwhacker',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[Full Power] <EXERT>, 1 <INK_COST> — Chosen character gains Challenger +2 this turn.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.abilityActivationResourceCost(1),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 2 }),
                })),
            },
        });

        registrar.addActionAbility({
            title: '[Clear-Cut] 2 <INK_COST>, Banish this item — Banish chosen Vineling character.',
            cost: [
                AbilityHelper.costs.abilityActivationResourceCost(2),
                AbilityHelper.costs.defeatSelf(),
            ],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card) => card.hasSomeSubtype(Subtype.Vineling),
                immediateEffect: AbilityHelper.immediateEffects.defeat(),
            },
        });
    }
}
