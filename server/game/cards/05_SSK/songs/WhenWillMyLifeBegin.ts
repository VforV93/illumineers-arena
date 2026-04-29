// rules_text: Chosen character can't challenge during their next turn. Draw a card.

import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { AbilityRestriction, CardType, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class WhenWillMyLifeBegin extends SongCard {
    protected override getImplementationId() {
        return {
            id: '197_SSK',
            internalName: 'when will my life begin?',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Chosen character can\'t challenge during their next turn. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Chosen character can\'t challenge']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Chosen character can\'t challenge during their next turn.',
                        cardTypeFilter: CardType.Character,
                        controller: WildcardRelativePlayer.Any,
                        zoneFilter: WildcardZoneName.AnyPlay,
                        immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                            target: context.target,
                            effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }),
                            targetPlayer: context.target.owner
                        }))
                    }),
                }),
            }),
        });
    }
}
