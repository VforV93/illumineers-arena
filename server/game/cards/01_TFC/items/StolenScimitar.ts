import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

// rules_text: SLASH — Chosen character gets +1 this turn. If a character named Aladdin is chosen, he gets +2 instead.
// flavor_text: Sometimes you've got to take what you can get.

export default class StolenScimitar extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '102_TFC',
            internalName: 'stolen scimitar',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[SLASH] <EXERT> — Chosen character gets +1 this turn. If a character named Aladdin is chosen, he gets +2 instead.',
            cost: AbilityHelper.costs.exhaustSelf(),
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                    condition: () => context.target?.isCharacter() && context.target.hasName('Aladdin'),
                    onTrue: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                    }),
                    onFalse: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 1, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                    }),
                })),
            },
        });
    }
}
