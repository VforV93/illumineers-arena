import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: Chosen character gains Evasive until the start of your next turn.
export default class YouCanFly extends SongCard {
    protected override getImplementationId() {
        return {
            id: '133_ROF',
            internalName: 'you can fly!',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Chosen character gains Evasive until the start of your next turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                    targetPlayer: context.player,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive }),
                })),
            },
        });
    }
}
