import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class DawsonPuzzlingSleuth extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '161_ARI',
            internalName: 'dawson_puzzling sleuth',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[BE SENSIBLE] Once during your turn, whenever a card is put into your inkwell, look at the top card of your deck. You may put it on either the top or the bottom of your deck.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                [EventName.OnCardInked]: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer
            },
            immediateEffect: AbilityHelper.immediateEffects.lookAtAndChooseOption((context) => {
                const topCardOfDeck = context.player.getTopCardOfDeck();
                return {
                    target: topCardOfDeck,
                    perCardButtons: [
                        { text: 'Put on top', arg: 'top', immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }) },
                        { text: 'Put on bottom', arg: 'bottom', immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck() }
                    ]
                };
            })
        });
    }
}
