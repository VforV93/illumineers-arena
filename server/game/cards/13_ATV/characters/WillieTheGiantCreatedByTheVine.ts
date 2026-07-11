import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Defend the Stalk\ Your Floodborn characters gain <Resist> +1. (Damage dealt to them is reduced by 1.)

export default class WillieTheGiantCreatedByTheVine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '178_ATV',
            internalName: 'willie the giant_created by the vine',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Defend the Stalk] Your Floodborn characters gain Resist +1.',
            matchTarget: (card, context) => card.isCharacter() && card.controller === context.source.controller && card.hasSomeSubtype(Subtype.Floodborn),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
        });
    }
}
