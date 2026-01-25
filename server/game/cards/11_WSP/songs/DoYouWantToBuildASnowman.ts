import AbilityHelper from '../../../AbilityHelper';
import { SongCard } from '../../../core/card/SongCard';
import { CardType, GainLoreType, RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ISongCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class DoYouWantToBuildASnowman extends SongCard {
    protected override getImplementationId () {
        return {
            id: '61_WSP',
            internalName: 'do you want to build a snowman?',
        };
    }

    public override setupCardAbilities(registrar: ISongCardAbilityRegistrar) {
        registrar.setActionAbility({
            title: 'Chosen opponent chooses YES! or NO!:',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects((context) => ({
                amountOfChoices: 1,
                decidingPlayer: context.player.opponent,
                choices: () => ({
                    ['YES! Opponent gains 3 lore']: AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: 3, target: context.player }),
                    ['NO! You choose a character of yours and put that card on the bottom of your deck']: AbilityHelper.immediateEffects.selectCard({
                        activePromptTitle: 'Choose a character of yours and put that card on the bottom of your deck',
                        player: RelativePlayer.Opponent,
                        cardTypeFilter: CardType.Character,
                        controller: RelativePlayer.Opponent,
                        zoneFilter: ZoneName.Character,
                        immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck()
                    })
                })
            }))
        });
    }
}