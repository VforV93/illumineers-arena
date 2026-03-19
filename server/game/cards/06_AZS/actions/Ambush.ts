import AbilityHelper from '../../../AbilityHelper';
import { contextualAbilityDamageAmount } from '../../../gameSystems/DamageSystem';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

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
                    amount: contextualAbilityDamageAmount((ctx) => {
                        return ctx.targets.cost?.getStrength?.() ?? 0;
                    }),
                })),
            },
        });
    }
}
