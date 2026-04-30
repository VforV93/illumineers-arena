import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class LumiereFieryFriend extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '113_URS',
            internalName: 'lumiere_fiery friend',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[FERVENT ADDRESS] Your other characters get +1<STRENGTH>.',
            matchTarget: (card, context) => card.controller === context.source.controller && card !== context.source && card.isCharacter(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}

