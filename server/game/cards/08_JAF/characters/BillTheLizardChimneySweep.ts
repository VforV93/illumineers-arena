import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class BillTheLizardChimneySweep extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '90_JAF',
            internalName: 'bill the lizard_chimney sweep',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[NOTHING TO IT] While another character in play has damage, this character gains Evasive.',
            condition: (context) => context.source.owner.getPlayCharacters().some((card) => card !== context.source && card.isCharacter() && (card.damage ?? 0) > 0),
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive })
        });
    }
}
