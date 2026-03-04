// rules_text: Choose one: • Deal 1 damage to each opposing character without Evasive. • Deal 3 damage to each opposing character with Evasive.

import AbilityHelper from '../../../AbilityHelper';
import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { ActionCard } from '../../../core/card/ActionCard';
import { KeywordName } from '../../../core/Constants';

export default class TugOfWar extends ActionCard {
    protected override getImplementationId() {
        return {
            id: '196_SSK',
            internalName: 'tug-of-war',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Choose one: • Deal 1 damage to each opposing character without Evasive. • Deal 3 damage to each opposing character with Evasive.',
            immediateEffect: AbilityHelper.immediateEffects.chooseModalEffects((context) => ({
                amountOfChoices: 1,
                choices: {
                    ['Deal 1 damage to each opposing character without Evasive']: AbilityHelper.immediateEffects.damage((context) => ({
                        amount: 1,
                        target: context.player.opponent.getPlayCharacters({
                            condition: (card) => card.isCharacter() && !card.hasSomeKeyword(KeywordName.Evasive)
                        })
                    })),
                    ['Deal 3 damage to each opposing character with Evasive']: AbilityHelper.immediateEffects.damage((context) => ({
                        amount: 3,
                        target: context.player.opponent.getPlayCharacters({
                            condition: (card) => card.isCharacter() && card.hasSomeKeyword(KeywordName.Evasive)
                        })
                    }))
                }
            }))
        });
    }
}
