import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class HiroHamadaFutureChampion extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '90_ARI',
            internalName: 'hiro hamada_future champion',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ORIGIN STORY] When you play a Floodborn character on this card, draw a card.',
            when: {
                onShiftDeclared: (event, context) =>
                    context.source.owner === context.player &&
                    context.source === event.shiftedCharacter &&
                    event.shiftingCharacter.hasSomeSubtype(Subtype.Floodborn)
            },
            immediateEffect: AbilityHelper.immediateEffects.draw()
        });
    }
}
