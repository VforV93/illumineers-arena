import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: <Ward> (Opponents can't choose this character except to challenge.) \Elusive Expertise\ While you have another Hunny character in play, this character gains <Evasive>. (Only characters with Evasive can challenge them.)

export default class RooHunnyRogue extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '83_ATV',
            internalName: 'roo_hunny rogue',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Elusive Expertise] While you have another Hunny character in play, this character gains Evasive.',
            matchTarget: (card, context) => card === context.source,
            condition: (context) => context.source.controller.getPlayCharacters({ condition: (c) => c !== context.source && c.hasSomeSubtype(Subtype.Hunny) }).length > 0,
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Evasive),
        });
    }
}
