import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Boost 2 THAT'S MINE Whenever he challenges another character, if there's a card under this character, each opponent loses 1 lore and you gain 1 lore.

export default class BeastAggressiveLord extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '113_WHI',
            internalName: 'beast_aggressive lord',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[THAT\'S MINE] Whenever he challenges another character, if there\'s a card under this character, each opponent loses 1 lore and you gain 1 lore.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source &&
                    event.attack.targets?.some((target) => target.isCharacter())
            },
            immediateEffect: AbilityHelper.immediateEffects.conditional({
                condition: (context) => context.source.hasCardUnder(),
                onTrue: AbilityHelper.immediateEffects.simultaneous([
                    AbilityHelper.immediateEffects.gainLore((context) => ({
                        type: GainLoreType.Other,
                        loreAmount: -1,
                        target: context.player.opponent
                    })),
                    AbilityHelper.immediateEffects.gainLore({
                        type: GainLoreType.Other,
                        loreAmount: 1
                    })
                ]),
                onFalse: AbilityHelper.immediateEffects.noAction()
            })
        });
    }
}
