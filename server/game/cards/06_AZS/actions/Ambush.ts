import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import type { Card } from '../../../core/card/Card';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';
import type { AbilityContext } from '../../../core/ability/AbilityContext';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class Ambush extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '198_AZS',
            internalName: 'ambush!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: '<EXERT> one of your characters to deal damage equal to their <STRENGTH> to chosen character.',
            cannotTargetFirst: true,
            cost: [AbilityHelper.costs.exertFriendlyCharacter()],
            targetResolver: {
                activePromptTitle: 'Deal damage equal to their <STRENGTH> to chosen character.',
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.damage(() => ({
                    amount: (ctx: AbilityContext, _card: Card) => {
                        return ctx.targets.cost?.getStrength?.() ?? 0;
                    },
                })),
            },
        });
    }
}
