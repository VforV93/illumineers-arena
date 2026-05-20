import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ChiefTuiWeavingATale extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '161_WSP',
            internalName: 'chief tui_weaving a tale',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[AND THEN...] Once during your turn, whenever a card is put into your inkwell, look at the top card of your deck. You may put it on either the top or the bottom of your deck.',
            limit: this.game.abilityLimit.perRound(1),
            when: {
                onCardInked: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer
            },
            immediateEffect: AbilityHelper.immediateEffects.lookAtAndChooseOption(
                (context) => {
                    const topCardOfDeck = context.player.getTopCardOfDeck();
                    const leaveOnTopButton = {
                        text: 'Put on top',
                        arg: 'top',
                        immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
                    };
                    const putOnBottom = {
                        text: 'Put on bottom',
                        arg: 'bottom',
                        immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck()
                    };

                    return {
                        target: topCardOfDeck,
                        perCardButtons: [leaveOnTopButton, putOnBottom]

                    };
                }
            )
        });
    }
}
