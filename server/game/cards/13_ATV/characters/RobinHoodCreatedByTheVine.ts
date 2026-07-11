import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName, Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: \Keen-Eyed\ Your Floodborn characters gain <Alert>. (They can challenge as if they had Evasive.)

export default class RobinHoodCreatedByTheVine extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '159_ATV',
            internalName: 'robin hood_created by the vine',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[Keen-Eyed] Your Floodborn characters gain Alert.',
            matchTarget: (card, context) => card.isCharacter() && card.controller === context.source.controller && card.hasSomeSubtype(Subtype.Floodborn),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword(KeywordName.Alert),
        });
    }
}
