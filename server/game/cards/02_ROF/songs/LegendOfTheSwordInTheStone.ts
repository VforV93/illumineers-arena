import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, KeywordName, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 2 or more can to sing this song for free.) Chosen character gains Challenger +3 this turn. (They get +3 while challenging.)
// flavor_text: A legend is sung of when England was young And knights were brave and bold

export default class LegendOfTheSwordInTheStone extends SongCard {
    protected override getImplementationId () {
        return {
            id: '64_ROF',
            internalName: 'legend of the sword in the stone',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Chosen character gains Challenger +3 this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: WildcardRelativePlayer.Any,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 3 }),
                })),
            },
        });
    }
}
