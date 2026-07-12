import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Hunny Alliance\ While you have another Hunny character in play, this character gains <Resist> +2. (Damage dealt to them is reduced by 2.)

export default class OwlHunnyRanger extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '185_ATV',
            internalName: 'owl_hunny ranger',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Hunny Alliance] While you have another Hunny character in play, this character gains Resist +2.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.getPlayCharacters({ condition: (c) => c !== context.source && c.hasSomeSubtype(Subtype.Hunny) }).length > 0,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 2 }),
        });
    }
}
