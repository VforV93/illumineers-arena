import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Ward (Opponents can't choose this character except to challenge.) TAKE THAT! Whenever you play an action, this character gets +2 this turn. WHO'S NEXT? While this character has 7 or more strength, he gets +2.

export default class PeteBadGuy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '88_ROF',
            internalName: 'pete_bad guy',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[TAKE THAT!] Whenever you play an action, this character gets +2 <STRENGTH> this turn.',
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

        registrar.addConstantAbility({
            title: '[WHO\'S NEXT?] While this character has 7 or more <STRENGTH>, he gets +2 <STRENGTH>.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.getStrength() >= 7,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
