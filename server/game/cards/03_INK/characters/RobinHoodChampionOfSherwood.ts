import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Robin Hood.)
//             SKILLED COMBATANT During your turn, whenever this character banishes another character in a challenge, gain 2 lore.
//             THE GOOD OF OTHERS When this character is banished in a challenge, you may draw a card.
export default class RobinHoodChampionOfSherwood extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '190_INK',
            internalName: 'robin hood_champion of sherwood',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SKILLED COMBATANT] During your turn, whenever this character banishes another character in a challenge, gain 2 lore.',
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer &&
                    event.isDefeatedByAttacker &&
                    DefeatCardSystem.defeatSourceCard(event) === context.source &&
                    event.defeatSource.attack.targets[0]?.isCharacter(),
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({
                loreAmount: 2,
                type: GainLoreType.Other,
            }),
        });

        registrar.addTriggeredAbility({
            title: '[THE GOOD OF OTHERS] When this character is banished in a challenge, you may draw a card.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    event.card === context.source &&
                    event.isDefeatedByAttacker &&
                    event.defeatSource?.type === DefeatSourceType.Attack,
            },
            immediateEffect: AbilityHelper.immediateEffects.draw(),
        });
    }
}
