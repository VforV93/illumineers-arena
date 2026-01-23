import AbilityHelper from '../../../AbilityHelper';
import { ActionCard } from '../../../core/card/ActionCard';

import type { IActionCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { GainLoreType, KeywordName } from '../../../core/Constants';

export default class SnowballFight extends ActionCard {
    protected override getImplementationId () {
        return {
            id: '95_WSP',
            internalName: 'snowball fight',
        };
    }

    public override setupCardAbilities(registrar: IActionCardAbilityRegistrar<this>) {
        registrar.setActionAbility({
            title: 'Each opponent chooses and discards a card. If you have a character with Evasive in play, gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => {
                return [
                    AbilityHelper.immediateEffects.conditional((context) => ({
                        condition: () => context.player.getPlayCharacters().some((card) => card.hasSomeKeyword(KeywordName.Evasive)),
                        onTrue: AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: 1 }),
                        onFalse: AbilityHelper.immediateEffects.noAction()
                    })),
                    AbilityHelper.immediateEffects.discardCardsFromOwnHand((context) => ({
                        target: context.player.opponent,
                        amount: 1
                    })),
                ];
            })
        });
    }
}