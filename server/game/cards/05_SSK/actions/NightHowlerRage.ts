// rules_text: Draw a card. Chosen character gains Reckless during their next turn. (They can't quest and must challenge if able.)

import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';
import { CardType, KeywordName, WildcardRelativePlayer, WildcardZoneName } from '../../../core/Constants';

export default class NightHowlerRage extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '95_SSK',
            internalName: 'night howler rage',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Draw a card. Chosen character gains Reckless during their next turn.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Chosen character gains Reckless']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Chosen character gains Reckless during their next turn.',
                        controller: WildcardRelativePlayer.Any,
                        cardTypeFilter: CardType.Character,
                        zoneFilter: WildcardZoneName.AnyPlay,
                        immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn((context) => ({
                            target: context.target,
                            effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Reckless })
                        }))
                    }),
                }),
            }),
        });
    }
}
