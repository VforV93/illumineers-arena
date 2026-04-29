import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { AbilityRestriction, CardType, WildcardRelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class FragileAsAFlower extends SongCard {
    protected override getImplementationId() {
        return {
            id: '65_WHI',
            internalName: 'fragile as a flower',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Draw a card. Exert chosen character with cost 2 or less. They can\'t ready at the start of their next turn.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Exert chosen character with cost 2 or less']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Exert chosen character with cost 2 or less. They can\'t ready at the start of their next turn.',
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        controller: WildcardRelativePlayer.Any,
                        cardCondition: (card) => card.isCharacter() && card.hasCost() && card.cost <= 2,
                        immediateEffect: AbilityHelper.immediateEffects.sequential([
                            AbilityHelper.immediateEffects.exert(),
                            AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn(() => ({
                                effect: AbilityHelper.ongoingEffects.cardCannot({
                                    cannot: AbilityRestriction.DoesNotReadyDuringRegroup
                                })
                            }))
                        ])
                    }),
                }),
            }),
        });
    }
}
