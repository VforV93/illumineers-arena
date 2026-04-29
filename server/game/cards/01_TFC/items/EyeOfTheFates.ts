import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

// rules_text: SEE THE FUTURE — Chosen character gets +1 this turn.
// flavor_text: You can change the future once you know what you're looking at.

export default class EyeOfTheFates extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '167_TFC',
            internalName: 'eye of the fates',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[SEE THE FUTURE] <EXERT> — Chosen character gets +1 this turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                }),
            },
        });
    }
}
