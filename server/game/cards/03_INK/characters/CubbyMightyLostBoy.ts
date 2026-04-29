import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { EventName, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: THE BEAR Whenever this character moves to a location, he gets +3 this turn.
// flavor_text: With Peter holding off Hook, Cubby did what he does best: break stuff.

export default class CubbyMightyLostBoy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '69_INK',
            internalName: 'cubby_mighty lost boy',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[THE BEAR] Whenever this character moves to a location, he gets +3 <STRENGTH> this turn.',
            when: {
                [EventName.OnCardMoved]: (event, context) =>
                    event.card === context.source &&
                    event.toZone === ZoneName.Character &&
                    context.source.isInAnyLocation(),
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source,
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 3,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                }),
            })),
        });
    }
}
