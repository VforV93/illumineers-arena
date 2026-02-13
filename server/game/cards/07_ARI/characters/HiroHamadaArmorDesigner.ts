import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class HiroHamadaArmorDesigner extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '96_ARI',
            internalName: 'hiro hamada_armor designer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[YOU CAN BE WAY MORE] Your Floodborn characters that have a card under them gain Evasive and Ward.',
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card.isCharacter() &&
                card.hasSomeSubtype(Subtype.Floodborn) &&
                card.hasCardUnder(),
            ongoingEffect: [
                AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Evasive }),
                AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Ward })
            ]
        });
    }
}
