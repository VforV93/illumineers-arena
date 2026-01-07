import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';
import { AbilityRestriction, CardType, TargetMode, ZoneName } from '../../../core/Constants';

export default class TheyNeverComeBack extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '78_JAF',
            internalName: 'they never come back',
        };
    }

    public override setupCardAbilities () {
        this.setActionAbility({
            title: 'Up to 2 chosen characters can\'t ready at the start of their next turn. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Choose characters that can\'t ready']: AbilityHelper.immediateEffects.selectCard({
                        mode: TargetMode.UpTo,
                        numCards: 2,
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        immediateEffect: AbilityHelper.immediateEffects.sequential([
                            AbilityHelper.immediateEffects.exert(),
                            AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn(() => ({
                                effect: AbilityHelper.ongoingEffects.cardCannot({
                                    cannot: AbilityRestriction.DoesNotReadyDuringRegroup
                                })
                            }))
                        ])
                    })
                })
            })
        });
    }
}