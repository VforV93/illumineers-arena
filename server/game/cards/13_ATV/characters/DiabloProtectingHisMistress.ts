import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Flurry of Feathers\ Your characters named Maleficent gain <Resist> +1. (Damage dealt to them is reduced by 1.)
// flavor_text: "You are the only one I can trust, my pet." —Maleficent

export default class DiabloProtectingHisMistress extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '193_ATV',
            internalName: 'diablo_protecting his mistress',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Flurry of Feathers] Your characters named Maleficent gain <Resist> +1.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasName('Maleficent'),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
        });
    }
}
