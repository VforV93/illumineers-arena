import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Chosen character gains Rush this turn. (They can challenge the turn they're played.)

export default class SwingIntoAction extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '62_URS',
            internalName: 'swing into action',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen character gains Rush this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Rush),
                })),
            },
        });
    }
}
