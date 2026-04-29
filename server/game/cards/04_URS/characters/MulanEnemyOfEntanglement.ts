import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: TIME TO SHINE Whenever you play an action, this character gets +2 this turn.
// flavor_text: Ursula's messengers fled, leaving behind tendrils of dark ink.

export default class MulanEnemyOfEntanglement extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '115_URS',
            internalName: 'mulan_enemy of entanglement',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TIME TO SHINE] Whenever you play an action, this character gets +2 <STRENGTH> this turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card !== context.source &&
                    event.card.isAction() &&
                    event.card.controller === context.source.controller,
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 2,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}
