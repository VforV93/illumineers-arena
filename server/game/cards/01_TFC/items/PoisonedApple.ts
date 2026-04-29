import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { CardType, Subtype, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: TAKE A BITE. . . 1 , Banish this item — Exert chosen character. If a Princess character is chosen, banish her instead.
// flavor_text: One taste of the poisoned apple, and the victim's eyes will close forever.... —The Queen

export default class PoisonedApple extends ItemCard {
    protected override getImplementationId () {
        return {
            id: '134_TFC',
            internalName: 'poisoned apple',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addActionAbility({
            title: '[TAKE A BITE. . .] 1 <INK_COST>, Banish this item — Exert chosen character. If a Princess character is chosen, banish her instead.',
            cost: [AbilityHelper.costs.abilityActivationResourceCost(1), AbilityHelper.costs.defeatSelf()],
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                    condition: () => context.target?.isCharacter() && context.target.hasSomeSubtype(Subtype.Princess),
                    onTrue: AbilityHelper.immediateEffects.defeat({ target: context.target }),
                    onFalse: AbilityHelper.immediateEffects.exert({ target: context.target }),
                })),
            },
        });
    }
}
