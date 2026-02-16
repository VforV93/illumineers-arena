// rules_text: A DELICATE BALANCE When you play this character, exert all cards in your inkwell, then return 2 cards at random from your inkwell to your hand. EVERYTHING THE LIGHT TOUCHES Whenever this character quests, ready all cards in your inkwell.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MufasaRulerOfPrideRock extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '150_SSK',
            internalName: 'mufasa_ruler of pride rock',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[A DELICATE BALANCE] When you play this character, exert all cards in your inkwell, then return 2 cards at random from your inkwell to your hand.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                return [
                    AbilityHelper.immediateEffects.exert({
                        target: context.player.inkwell
                    }),
                    AbilityHelper.immediateEffects.conditional((context) => {
                        const count = Math.min(2, context.player.inkwell.length);
                        return {
                            condition: () => count > 0,
                            onTrue: AbilityHelper.immediateEffects.randomSelection({
                                target: context.player.getRandomInks(context, count),
                                count,
                                innerSystem: AbilityHelper.immediateEffects.returnToHand()
                            }),
                            onFalse: AbilityHelper.immediateEffects.noAction()
                        };
                    })
                ];
            })
        });

        registrar.addWhenQuestTriggeredAbility({
            title: '[EVERYTHING THE LIGHT TOUCHES] Whenever this character quests, ready all cards in your inkwell.',
            immediateEffect: AbilityHelper.immediateEffects.ready((context) => ({
                target: context.player.inkwell
            }))
        });
    }
}
