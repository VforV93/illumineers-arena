// rules_text: Remove up to 3 damage from chosen character and ready them. They can't quest or challenge for the rest of this turn.

import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { AbilityRestriction, CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TryEverything extends SongCard {
    protected override getImplementationId() {
        return {
            id: '25_SSK',
            internalName: 'try everything',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Remove up to 3 damage from chosen character and ready them. They can\'t quest or challenge for the rest of this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: WildcardRelativePlayer.Any,
                zoneFilter: WildcardZoneName.AnyPlay,
                immediateEffect: AbilityHelper.immediateEffects.sequential([
                    AbilityHelper.immediateEffects.distributeHealingAmong({
                        amountToDistribute: 3,
                        maxTargets: 1,
                        cardTypeFilter: CardType.Character,
                        controller: WildcardRelativePlayer.Any,
                        canChooseNoTargets: true,
                        isRemoving: true,
                    }),
                    AbilityHelper.immediateEffects.ready(),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest })
                    }),
                    AbilityHelper.immediateEffects.forThisTurnCardEffect({
                        effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack })
                    })
                ])
            }
        });
    }
}
