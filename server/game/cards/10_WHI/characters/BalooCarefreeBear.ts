import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Baloo.) ROLL WITH IT When you play this character, choose one: • Each player draws a card. • Each player chooses and discards a card.

export default class BalooCarefreeBear extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '85_WHI',
            internalName: 'baloo_carefree bear',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[ROLL WITH IT] When you play this character, choose one:<ul><li>Each player draws a card.</li><li>Each player chooses and discards a card.</li></ul>',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects({
                amountOfChoices: 1,
                choices: () => ({
                    ['Each player draws a card']: AbilityHelper.immediateEffects.sequential((context) => [
                        AbilityHelper.immediateEffects.draw({ target: context.player }),
                        AbilityHelper.immediateEffects.draw({ target: context.player.opponent })
                    ]),
                    ['Each player chooses and discards a card']: AbilityHelper.immediateEffects.sequential((context) => [
                        AbilityHelper.immediateEffects.discardCardsFromOwnHand((ctx) => ({ target: ctx.player, amount: 1 })),
                        AbilityHelper.immediateEffects.discardCardsFromOwnHand((ctx) => ({ target: ctx.player.opponent, amount: 1 }))
                    ])
                })
            })
        });
    }
}
