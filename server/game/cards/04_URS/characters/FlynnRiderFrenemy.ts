import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: NARROW ADVANTAGE At the start of your turn, if you have a character in play with more than each opposing character, gain 3 lore.
// flavor_text: You guys look busy—I'll just keep an eye on this lore for you.

export default class FlynnRiderFrenemy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '106_URS',
            internalName: 'flynn rider_frenemy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[NARROW ADVANTAGE] At the start of your turn, if you have a character in play with more strength than each opposing character, gain 3 lore.',
            when: {
                onSetPhase: (_event, context) => context.game.actionPhaseActivePlayer === context.source.owner,
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional((context) => ({
                condition: () => {
                    const myChars = context.player.getPlayCharacters();
                    const oppChars = context.player.opponent.getPlayCharacters();
                    if (myChars.length === 0) {
                        return false;
                    }
                    const maxOppStrength = oppChars.length === 0 ? -1 : Math.max(...oppChars.map((c) => c.getStrength()));
                    return myChars.some((c) => c.getStrength() > maxOppStrength);
                },
                onTrue: AbilityHelper.immediateEffects.gainLore({ loreAmount: 3, type: GainLoreType.Other }),
                onFalse: AbilityHelper.immediateEffects.noAction(),
            })),
        });
    }
}
