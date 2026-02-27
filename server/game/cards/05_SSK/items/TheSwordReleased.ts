// rules_text: POWER APPOINTED At the start of your turn, if you have a character in play with more <STRENGTH> than each opposing character in play, each opponent loses 1 lore and you gain lore equal to the lore lost.

import AbilityHelper from '../../../AbilityHelper';
import { ItemCard } from '../../../core/card/ItemCard';
import { GainLoreType } from '../../../core/Constants';

import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';

export default class TheSwordReleased extends ItemCard {
    protected override getImplementationId() {
        return {
            id: '133_SSK',
            internalName: 'the sword released',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[POWER APPOINTED] At the start of your turn, if you have a character in play with more <STRENGTH> than each opposing character in play, each opponent loses 1 lore and you gain lore equal to the lore lost.',
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => {
                const myCharacters = context.player.getPlayCharacters();
                const opponentCharacters = context.player.opponent.getPlayCharacters();
                const myMaxStrength = myCharacters.reduce((max, card) => Math.max(max, card.getStrength()), 0);
                const opponentMaxStrength = opponentCharacters.reduce((max, card) => Math.max(max, card.getStrength()), 0);
                return {
                    condition: () => myMaxStrength > opponentMaxStrength,
                    onTrue: AbilityHelper.immediateEffects.sequential([
                        AbilityHelper.immediateEffects.gainLore({
                            type: GainLoreType.Other,
                            loreAmount: -1,
                            target: context.player.opponent,
                        }),
                        AbilityHelper.immediateEffects.gainLore({
                            type: GainLoreType.Other,
                            loreAmount: 1,
                            target: context.player,
                        }),
                    ]),
                    onFalse: AbilityHelper.immediateEffects.noAction(),
                };
            }),
        });
    }
}
