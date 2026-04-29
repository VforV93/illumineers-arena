import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

// rules_text: CHILLY LABOR — Chosen character gets -1 this turn.
// flavor_text: Frozen ink can be harvested and processed to many useful ends.

export default class IceBlock extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '168_URS',
            internalName: 'ice block',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[CHILLY LABOR] <EXERT> — Chosen character gets -1 this turn.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                })),
            },
        });
    }
}
