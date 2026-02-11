import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class BeastGraciousPrince extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '4_FAB',
            internalName: 'beast_gracious prince',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[FULL DANCE CARD] Your Princess characters get +1 <STRENGTH> and +1 <WILLPOWER>.',
            matchTarget: (card, context) => card.owner === context.source.owner && card.isCharacter() && card.hasSomeSubtype(Subtype.Princess),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 1,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
