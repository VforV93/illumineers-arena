import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, RelativePlayer, Subtype, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Return chosen character of yours to your hand. If you returned a Hero character this way, draw 2 cards.

export default class SuperRelocationProgram extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '63_WIL',
            internalName: 'super relocation program',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Return chosen character of yours to your hand. If you returned a Hero character this way, draw 2 cards.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Self,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand(),
            },
            then: (thenContext) => ({
                title: 'Draw 2 cards.',
                thenCondition: () => {
                    const returned = thenContext.target;
                    return !!(returned && !Array.isArray(returned) && returned.hasSomeSubtype(Subtype.Hero));
                },
                immediateEffect: AbilityHelper.immediateEffects.draw({ amount: 2 }),
            }),
        });
    }
}
