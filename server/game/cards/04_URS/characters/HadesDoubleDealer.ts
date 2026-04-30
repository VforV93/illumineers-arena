import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';
import { CostAdjustType } from '../../../core/cost/CostAdjuster';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: HERE'S THE TRADE-OFF , Banish one of your other characters — Play a character with the same name as the banished character for free.

export default class HadesDoubleDealer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '74_URS',
            internalName: 'hades_double dealer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addActionAbility({
            title: '[HERE\'S THE TRADE-OFF] <EXERT>, Banish one of your other characters — Play a character with the same name as the banished character for free.',
            cost: [
                AbilityHelper.costs.exhaustSelf(),
                AbilityHelper.costs.defeat({
                    cardTypeFilter: CardType.Character,
                    controller: RelativePlayer.Self,
                    zoneFilter: ZoneName.Character,
                    cardCondition: (card, context) => card !== context.source,
                }, 'Choose a character to banish'),
            ],
            immediateEffect: AbilityHelper.immediateEffects.selectCard((context) => ({
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Hand,
                controller: RelativePlayer.Self,
                cardCondition: (card) => {
                    const banishedCard = Array.isArray(context.costs?.defeat)
                        ? context.costs.defeat[0]
                        : context.costs?.defeat;
                    return banishedCard ? card.hasName(banishedCard.title) : false;
                },
                immediateEffect: AbilityHelper.immediateEffects.playCardFromHand({
                    playAsType: CardType.Character,
                    adjustCost: { costAdjustType: CostAdjustType.Free },
                }),
            })),
        });
    }
}
