import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Chosen character gets -3 {S} this turn.
// flavor_text: “Hey, careful, buddy! That's not me. That's a vine copy of me!” —Aladdin

export default class Startle extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '169_ATV',
            internalName: 'startle',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen character gets -3 <STRENGTH> this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -3, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                })),
            },
        });
    }
}
