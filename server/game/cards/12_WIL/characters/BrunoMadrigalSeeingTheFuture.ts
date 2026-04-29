import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Change the Outcome\ When you play this character, you may look at the top card of chosen player's deck. Put it on either the top or the bottom of their deck.

export default class BrunoMadrigalSeeingTheFuture extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '156_WIL',
            internalName: 'bruno madrigal_seeing the future',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[Change the Outcome] When you play this character, you may look at the top card of chosen player\'s deck. Put it on either the top or the bottom of their deck.',
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    'Your deck': AbilityHelper.immediateEffects.lookAtAndChooseOption((context) => {
                        const topCard = context.player.getTopCardOfDeck();
                        return {
                            target: topCard,
                            perCardButtons: [
                                {
                                    text: 'Put on top',
                                    arg: 'top',
                                    immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                                },
                                {
                                    text: 'Put on bottom',
                                    arg: 'bottom',
                                    immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
                                },
                            ],
                        };
                    }),
                    'Opponent\'s deck': AbilityHelper.immediateEffects.lookAtAndChooseOption((context) => {
                        const topCard = context.player.opponent.getTopCardOfDeck();
                        return {
                            target: topCard,
                            perCardButtons: [
                                {
                                    text: 'Put on top',
                                    arg: 'top',
                                    immediateEffect: AbilityHelper.immediateEffects.noAction({ hasLegalTarget: true }),
                                },
                                {
                                    text: 'Put on bottom',
                                    arg: 'bottom',
                                    immediateEffect: AbilityHelper.immediateEffects.moveToBottomOfDeck(),
                                },
                            ],
                        };
                    }),
                }),
            }),
        });
    }
}
