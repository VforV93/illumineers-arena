import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { CardType, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

// rules_text: Chosen character gets +2 this turn. If a Villain character is chosen, they get +3 instead.
// flavor_text: A true king takes matters into his own claws. —Scar

export default class ViciousBetrayal extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '100_TFC',
            internalName: 'vicious betrayal',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen character gets +2 this turn. If a Villain character is chosen, they get +3 instead.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                    condition: () => context.target?.isCharacter() && context.target.hasSomeSubtype(Subtype.Villain),
                    onTrue: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 3, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                    }),
                    onFalse: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        target: context.target,
                        effect: AbilityHelper.ongoingEffects.modifyStats({ strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                    }),
                })),
            },
        });
    }
}
