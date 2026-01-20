import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BasilDisguisedDetective extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '91_AZS',
            internalName: 'basil_disguised detective'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TWISTS AND TURNS] During your turn, whenever a card is put into your inkwell, you may pay 1 to have chosen opponent choose and discard a card.',
            when: {
                onCardInked: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.payInkCost((context) => ({
                target: context.player,
                amount: 1
            })),
            ifYouDo: {
                title: 'Chosen opponent chooses and discards a card',
                immediateEffect: AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                    target: context.player.opponent,
                    amount: 1
                }))
            }
        });
    }
}
