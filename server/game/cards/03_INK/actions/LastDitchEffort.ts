import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Exert chosen opposing character. Then chosen character of yours gains Challenger +2 this turn.
export default class LastDitchEffort extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '62_INK',
            internalName: 'last-ditch effort',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Exert chosen opposing character. Then chosen character of yours gains Challenger +2 this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.exert(),
            },
            then: {
                title: 'Chosen character of yours gains Challenger +2 this turn.',
                targetResolver: {
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Character,
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.gainKeyword({
                            keyword: KeywordName.Challenger,
                            amount: 2,
                        }),
                    }),
                },
            },
        });
    }
}
