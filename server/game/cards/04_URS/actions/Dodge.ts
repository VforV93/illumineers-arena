import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Chosen character gains Ward and Evasive until the start of your next turn. (Opponents can't choose them except to challenge. Only characters with Evasive can challenge them.)
// flavor_text: Missed me, you doggone bully!

export default class Dodge extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '93_URS',
            internalName: 'dodge!',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Chosen character gains Ward and Evasive until the start of your next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.target,
                    targetPlayer: context.player,
                    effect: [
                        AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Ward),
                        AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
                    ],
                })),
            },
        });
    }
}
