import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


// rules_text: \Worthy Investment\ Your locations gain <Resist> +1. (Damage dealt to them is reduced by 1.)
// flavor_text: "You don't become the most wanted cat in the realm by playing nice."

export default class FatCatCriminalBusinessman extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '187_WIL',
            internalName: 'fat cat_criminal businessman',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Worthy Investment] Your locations gain Resist +1.',
            matchTarget: (card, context) => card.owner === context.source.owner && card.isLocation(),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
        });
    }
}
