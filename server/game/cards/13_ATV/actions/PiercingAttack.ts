import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Deal 2 damage to chosen character. This damage can't be reduced by <Resist>.

export default class PiercingAttack extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '102_ATV',
            internalName: 'piercing attack',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Deal 2 damage to chosen character. This damage can\'t be reduced by Resist.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage({ amount: 2, isUnpreventable: true }),
            },
        });
    }
}
