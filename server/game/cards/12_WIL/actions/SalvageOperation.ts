import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Return an item card from your discard to your hand. If you have a character with 4 {W} or more in play, gain 1 lore.
// flavor_text: "Can you lift the Ranger Plane up a little higher, Zipper? I've just about got it." —Gadget Hackwrench

export default class SalvageOperation extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '165_WIL',
            internalName: 'salvage operation',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.addPlayRestrictionAbility({
            title: 'Return an item card from your discard to your hand.',
            restrictedActionCondition: (context) =>
                !context.player.discard.some((c) => c.isItem()),
        });

        registrar.setActionAbility({
            title: 'Return an item card from your discard to your hand. If you have a character with 4 <WILLPOWER> or more in play, gain 1 lore.',
            targetResolver: {
                cardTypeFilter: CardType.Item,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
            then: (context) => ({
                title: 'If you have a character with 4 <WILLPOWER> or more in play, gain 1 lore.',
                immediateEffect: AbilityHelper.immediateEffects.conditional({
                    condition: () => context.player.getPlayCharacters().some((c) => c.getWillpower() >= 4),
                    onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 1, type: GainLoreType.Other }),
                    onFalse: AbilityHelper.immediateEffects.noAction(),
                }),
            }),
        });
    }
}
