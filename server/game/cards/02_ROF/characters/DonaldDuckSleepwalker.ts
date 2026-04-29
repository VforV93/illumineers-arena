import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: STARTLED AWAKE Whenever you play an action, this character gets +2 this turn.
export default class DonaldDuckSleepwalker extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '78_ROF',
            internalName: 'donald duck_sleepwalker',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[STARTLED AWAKE] Whenever you play an action, this character gets +2 <STRENGTH> this turn.',
            when: {
                onCardPlayed: (event, context) =>
                    event.card.isAction() && event.player === context.source.controller,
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
