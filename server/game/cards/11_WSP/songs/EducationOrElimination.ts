import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, KeywordName, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class EducationOrElimination extends SongCard {
    protected override getImplementationId() {
        return {
            id: '97_WSP',
            internalName: 'education or elimination'
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Choose one: Draw a card and give one of your characters +1<LORE> and Evasive until the start of your next turn; or banish a damaged character.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Draw a card. Chosen character of yours gets +1<LORE> and gains Evasive until the start of your next turn']: AbilityHelper.immediateEffects.sequential(() => [
                        AbilityHelper.immediateEffects.draw(),
                        AbilityHelper.immediateEffects.selectCard({
                            activePromptTitle: 'Chosen character of yours gets +1<LORE> and gains Evasive until the start of your next turn.',
                            cardTypeFilter: CardType.Character,
                            controller: RelativePlayer.Self,
                            zoneFilter: ZoneName.Character,
                            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn({
                                effect: [
                                    AbilityHelper.ongoingEffects.modifyStats({
                                        strength: 0,
                                        willpower: 0,
                                        lore: 1,
                                        moveCost: 0,
                                        singerValue: 0
                                    }),
                                    AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
                                ]
                            })
                        })
                    ]),
                    ['Banish chosen damaged character']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Banish chosen damaged character.',
                        cardTypeFilter: CardType.Character,
                        zoneFilter: ZoneName.Character,
                        cardCondition: (card) => card.isCharacter() && card.damage > 0,
                        immediateEffect: AbilityHelper.immediateEffects.defeat()
                    })
                })
            })
        });
    }
}
