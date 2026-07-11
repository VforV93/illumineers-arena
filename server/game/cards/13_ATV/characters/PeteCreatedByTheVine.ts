import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Thorny Overgrowth\ Your Floodborn characters gain <Challenger> +1. (They get +1 {S} while challenging.)

export default class PeteCreatedByTheVine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '52_ATV',
            internalName: 'pete_created by the vine',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Thorny Overgrowth] Your Floodborn characters gain Challenger +1.',
            matchTarget: (card, context) => card.isCharacter() && card.controller === context.source.controller && card.hasSomeSubtype(Subtype.Floodborn),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Challenger, amount: 1 }),
        });
    }
}
