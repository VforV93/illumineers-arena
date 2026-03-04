// rules_text: TAXES NEVER FAIL ME Whenever you play an item, this character gets +2 <STRENGTH> this turn.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class PrinceJohnOpportunisticBriber extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '141_SSK',
            internalName: 'prince john_opportunistic briber',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TAXES NEVER FAIL ME] Whenever you play an item, this character gets +2 <STRENGTH> this turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.controller === context.source.controller && event.card.isItem()
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0
                })
            }))
        });
    }
}
