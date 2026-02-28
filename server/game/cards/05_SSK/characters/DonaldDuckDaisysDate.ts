// rules_text: PLUCKY PLAY Whenever this character challenges another character, each opponent loses 1 lore.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class DonaldDuckDaisysDate extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '122_SSK',
            internalName: 'donald duck_daisy\'s date',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[PLUCKY PLAY] Whenever this character challenges another character, each opponent loses 1 lore.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                type: GainLoreType.Other,
                loreAmount: -1,
                target: context.player.opponent
            }))
        });
    }
}
