// rules_text: ROYALLY BIG REWARDS At the end of your turn, if you have any characters in play with 5 or more <STRENGTH>, gain 2 lore. If you have any in play with 10 or more <STRENGTH>, gain 5 lore instead.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class MaximusTeamChampion extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '105_SSK',
            internalName: 'maximus_team champion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ROYALLY BIG REWARDS] At the end of your turn, if you have any characters in play with 5 or more <STRENGTH>, gain 2 lore. If you have any in play with 10 or more <STRENGTH>, gain 5 lore instead.',
            when: {
                onRoundEnded: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => {
                const chars = context.player.getPlayCharacters();
                const has10Plus = chars.some((c) => c.getStrength() >= 10);
                const has5Plus = chars.some((c) => c.getStrength() >= 5);
                const lore5Gain = has5Plus ? 2 : 0;
                const lore10Gain = has10Plus ? 5 : 0;
                const lore2Gain = Math.max(lore5Gain, lore10Gain);

                return {
                    condition: () => lore2Gain > 0,
                    onTrue: AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: lore2Gain }),
                    onFalse: AbilityHelper.immediateEffects.noAction()
                };
            })
        });
    }
}
