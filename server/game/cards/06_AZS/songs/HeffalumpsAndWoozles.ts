import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

// rules_text: (A character with cost 2 or more can to sing this song for free.) Chosen opposing character can't quest during their next turn. Draw a card.
// flavor_text: If honey's what you covet, you'll find that they love it

export default class HeffalumpsAndWoozles extends SongCard {
    protected override getImplementationId () {
        return {
            id: '95_AZS',
            internalName: 'heffalumps and woozles',
        };
    }

    public override setupCardAbilities (registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Chosen opposing character can\'t quest during their next turn. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Chosen opposing character can\'t quest']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Chosen opposing character can\'t quest during their next turn.',
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Opponent,
                        zoneFilter: ZoneName.Character,
                        immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn({
                            effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest })
                        })
                    }),
                }),
            }),
        });
    }
}
