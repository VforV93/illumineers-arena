import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WE'LL HAVE TO LOOK INTO THIS Whenever this character quests, you may look at the top card of chosen player's deck. Put it on top of their deck or into their discard.

export default class MadHatterEccentricHost extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '59_AZS',
            internalName: 'mad hatter_eccentric host',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[WE\'LL HAVE TO LOOK INTO THIS] Whenever this character quests, you may look at the top card of chosen player\'s deck. Put it on top of their deck or into their discard.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Look at top card of your deck']: AbilityHelper.immediateEffects.conditional({
                        condition: (context) => context.player.getTopCardOfDeck() != null,
                        onTrue: AbilityHelper.immediateEffects.lookAtAndChooseOption((context) => {
                            const topCard = context.player.getTopCardOfDeck();
                            return {
                                target: topCard,
                                perCardButtons: [
                                    { text: 'Put on top', arg: 'top', immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }) },
                                    { text: 'Put into discard', arg: 'discard', immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard() }
                                ]
                            };
                        }),
                        onFalse: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
                    }),
                    ['Look at top card of opponent\'s deck']: AbilityHelper.immediateEffects.conditional({
                        condition: (context) => context.player.opponent.getTopCardOfDeck() != null,
                        onTrue: AbilityHelper.immediateEffects.lookAtAndChooseOption((context) => {
                            const topCard = context.player.opponent.getTopCardOfDeck();
                            return {
                                target: topCard,
                                perCardButtons: [
                                    { text: 'Put on top', arg: 'top', immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }) },
                                    { text: 'Put into discard', arg: 'discard', immediateEffect: AbilityHelper.immediateEffects.discardSpecificCard() }
                                ]
                            };
                        }),
                        onFalse: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true })
                    })
                })
            })
        });
    }
}
