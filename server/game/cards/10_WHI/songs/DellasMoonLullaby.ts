import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';


import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class DellasMoonLullaby extends SongCard {
    protected override getImplementationId () {
        return {
            id: '28_WHI',
            internalName: 'della\'s moon lullaby',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Chosen opposing character gets -2<STRENGTH> until the start of your next turn. Draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 2,
                choices: () => ({
                    ['Draw a card']: AbilityHelper.immediateEffects.draw(),
                    ['Opposing character gets -2<STRENGTH>']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Chosen opposing character gets -2 <STRENGTH> until the start of your next turn.',
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Opponent,
                        zoneFilter: ZoneName.Character,
                        immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilStartOfNextTurn((context) => ({
                            targetPlayer: context.source.owner,
                            effect: AbilityHelper.ongoingEffects.modifyStats({
                                strength: -2,
                                willpower: 0,
                                lore: 0,
                                moveCost: 0,
                                singerValue: 0
                            })
                        })),
                    }),
                })
            })
        });
    }
}