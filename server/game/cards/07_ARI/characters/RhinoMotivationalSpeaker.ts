import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class RhinoMotivationalSpeaker extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '1_ARI',
            internalName: 'rhino_motivational speaker',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[DESTINY CALLING] Your other characters get +2 <WILLPOWER>.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card.isCharacter() &&
                card.uuid !== context.source.uuid,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 2,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
