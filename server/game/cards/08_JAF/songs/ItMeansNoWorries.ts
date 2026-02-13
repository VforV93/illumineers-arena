import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer, TargetMode, ZoneName } from '../../../core/Constants';
import * as AbilityLimit from '../../../core/ability/AbilityLimit';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


export default class ItMeansNoWorries extends SongCard {
    protected override getImplementationId() {
        return {
            id: '42_JAF',
            internalName: 'it means no worries',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Return up to 3 character cards from your discard to your hand. You pay 2 less for the next character you play this turn.',
            targetResolver: {
                mode: TargetMode.UpTo,
                numCards: 3,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Discard,
                controller: RelativePlayer.Self,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            },
            then: {
                title: 'You pay 2 less for the next character you play this turn',
                immediateEffect: AbilityHelper.immediateEffects.forThisPhasePlayerEffect({
                    ongoingEffectDescription: 'pay 2 less for the next character played by',
                    ongoingEffectTargetDescription: 'them',
                    effect: AbilityHelper.ongoingEffects.decreaseCost({
                        cardTypeFilter: CardType.Character,
                        limit: AbilityLimit.perRound(1),
                        amount: 2
                    })
                })
            }
        });
    }
}
