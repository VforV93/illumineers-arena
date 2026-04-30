// rules_text: Chosen character can't challenge during their next turn. Draw a card.

import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { AbilityRestriction, CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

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
                        zoneFilter: ZoneName.Character,
                        immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect({
                            title: 'Can\'t challenge during their next turn.',
                            when: {
                                onBeginRound: (_event, effectContext) =>
                                    effectContext.game.actionPhaseActivePlayer === effectContext.ongoingEffect.target[0].owner,
                            },
                            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                                effect: AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }),
                            }),
                        }),
                    }),
                }),
            }),
        });
    }
}
