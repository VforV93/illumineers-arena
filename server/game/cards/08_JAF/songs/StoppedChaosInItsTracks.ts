import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, TargetMode, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Sing Together 8 (Any number of your or your teammates' characters with total cost 8 or more may to sing this song for free.) Return up to 2 chosen characters with 3 <STRENGTH> or less each to their player's hand.

export default class StoppedChaosInItsTracks extends SongCard {
    protected override getImplementationId() {
        return {
            id: '115_JAF',
            internalName: 'stopped chaos in its tracks',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Return up to 2 chosen characters with 3 <STRENGTH> or less each to their player\'s hand.',
            targetResolver: {
                mode: TargetMode.UpTo,
                numCards: 2,
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.getStrength() <= 3,
                immediateEffect: AbilityHelper.immediateEffects.returnToHand()
            }
        });
    }
}
