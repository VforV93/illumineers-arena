import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Chosen character gains Reckless during their next turn. (They can't quest and must challenge if able.)
// flavor_text: It's only fitting that the finest hunter gets the foulest beast! —Gaston

export default class TheBeastIsMine extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '99_TFC',
            internalName: 'the beast is mine!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen character gains Reckless during their next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect((context) => ({
                    title: 'Chosen character gains Reckless during their next turn.',
                    when: {
                        onBeginRound: (_event, ctx) =>
                            ctx.game.actionPhaseActivePlayer === ctx.ongoingEffect.target[0].owner,
                    },
                    immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless }),
                    }),
                })),
            },
        });
    }
}
