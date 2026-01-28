import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class EeyoreInTheWay extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '45_WSP',
            internalName: 'eeyore_in the way'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addDecreaseCostAbility({
            title: '[THANKS FOR NOTICIN\' ME] For each exerted character in play, you pay 1 <INK_COST> less to play this character.',
            amount: (_card, player) => player.game.playZone.getCharacterCards().filter((character) => character.exerted).length
        });

        registrar.addWhenPlayedAbility({
            title: '[SORRY ABOUT THAT] When you play this character, for each opposing player, you may choose a character of theirs. They can\'t ready at the start of their next turn.',
            targetResolver: {
                canChooseNoCards: true,
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.cardLastingEffectUntilEndOfTargetNextTurn({
                    effect: AbilityHelper.ongoingEffects.cardCannot({
                        cannot: AbilityRestriction.DoesNotReadyDuringRegroup
                    })
                })
            }
        });
    }
}
