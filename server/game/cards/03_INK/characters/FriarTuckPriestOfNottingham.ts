import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { RelativePlayer, ZoneName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: YOU THIEVING SCOUNDREL When you play this character, the player or players with the most cards in their hand chooses and discards a card.
// flavor_text: Get outta my church! Out! Out! Out!

export default class FriarTuckPriestOfNottingham extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '73_INK',
            internalName: 'friar tuck_priest of nottingham',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[YOU THIEVING SCOUNDREL] When you play this character, the player or players with the most cards in their hand chooses and discards a card.',
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => {
                const opponentCount = context.player.opponent.hand.length;
                const selfCount = context.player.hand.length;
                return {
                    condition: () => opponentCount === selfCount,
                    onTrue: AbilityHelper.immediateEffects.sequential([
                        AbilityHelper.immediateEffects.selectCard({
                            controller: RelativePlayer.Opponent,
                            choosingPlayer: RelativePlayer.Opponent,
                            zoneFilter: ZoneName.Hand,
                            immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
                        }),
                        AbilityHelper.immediateEffects.selectCard({
                            controller: RelativePlayer.Self,
                            choosingPlayer: RelativePlayer.Self,
                            zoneFilter: ZoneName.Hand,
                            immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
                        }),
                    ]),
                    onFalse: AbilityHelper.immediateEffects.conditional({
                        condition: () => opponentCount > selfCount,
                        onTrue: AbilityHelper.immediateEffects.selectCard({
                            controller: RelativePlayer.Opponent,
                            choosingPlayer: RelativePlayer.Opponent,
                            zoneFilter: ZoneName.Hand,
                            immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
                        }),
                        onFalse: AbilityHelper.immediateEffects.selectCard({
                            controller: RelativePlayer.Self,
                            choosingPlayer: RelativePlayer.Self,
                            zoneFilter: ZoneName.Hand,
                            immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard(),
                        }),
                    }),
                };
            }),
        });
    }
}
