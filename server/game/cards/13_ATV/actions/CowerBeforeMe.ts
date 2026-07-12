import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityRestriction, CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Up to 2 chosen opposing characters can't challenge during their next turn.

export default class CowerBeforeMe extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '198_ATV',
            internalName: 'cower before me!',
        };
    }

    public override setupCardAbilities (registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Up to 2 chosen opposing characters can\'t challenge during their next turn.',
            targetResolver: {
                mode: TargetMode.UpTo,
                numCards: 2,
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    target: context.target,
                    targetPlayer: context.player,
                    effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }),
                })),
            },
        });
    }
}
