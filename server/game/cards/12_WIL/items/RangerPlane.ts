import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


// rules_text: \Air Support\ Your characters gain <Support>. (Whenever they quest, you may add their {S} to another chosen character's {S} this turn.) \Big Lift\ {E} — Chosen character with 10 {S} or more gets +3 {L} this turn.

export default class RangerPlane extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '167_WIL',
            internalName: 'ranger plane',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addConstantAbility({
            title: '[Air Support] Your characters gain Support.',
            matchTarget: (card, context) => card.isCharacter() && card.controller === context.source.controller,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Support }),
        });

        registrar.addActionAbility({
            title: '[Big Lift] <EXERT> — Chosen character with 10 <STRENGTH> or more gets +3 <LORE> this turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                cardCondition: (card) => card.isCharacter() && card.getStrength() >= 10,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 3, moveCost: 0, singerValue: 0 }),
                })),
            },
        });
    }
}
