import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';


// rules_text: (A character with cost 3 or more can {E} to sing this song for free.) Chosen opposing character can't challenge and must quest during their next turn if able. Draw a card.

export default class ThisGrowingPressure extends SongCard {
    protected override getImplementationId () {
        return {
            id: '29_WIL',
            internalName: 'this growing pressure',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Chosen opposing character can\'t challenge and must quest during their next turn if able. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                    ['Chosen opposing character can\'t challenge and must quest during their next turn if able']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Choose an opposing character.',
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Opponent,
                        zoneFilter: ZoneName.Character,
                        immediateEffect: AbilityHelper.immediateEffects.delayedCardEffect({
                            title: 'Can\'t challenge and must quest during their next turn.',
                            when: {
                                onBeginRound: (_event, effectContext) =>
                                    effectContext.game.actionPhaseActivePlayer === effectContext.ongoingEffect.target[0].owner,
                            },
                            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                                effect: [
                                    AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack }),
                                    AbilityHelper.ongoingEffects.mustQuest(),
                                ],
                            }),
                        }),
                    }),
                }),
            }),
        });
    }
}
