import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LadyDecisiveDog extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '33_JAF',
            internalName: 'lady_decisive dog',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[PACK OF HER OWN] Whenever you play a character, this character gets +1<STRENGTH> this turn.',
            when: {
                onUnitEntersPlay: (event, context) => {
                    return event.card.owner === context.source.owner && event.card.isCharacter() && event.card.uuid !== context.source.uuid;
                }
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect({
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 1,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0
                })
            })
        });

        registrar.addConstantAbility({
            title: '[TAKE THE LEAD] While this character has 3 <STRENGTH> or more, she gets +2 <LORE>.',
            matchTarget: (card, context) => card.isCharacter() && card === context.source && card.getStrength() >= 3,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 2,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}