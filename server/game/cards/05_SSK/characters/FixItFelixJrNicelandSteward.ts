// rules_text: BUILDING TOGETHER Your locations get +2 <WILLPOWER>.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class FixItFelixJrNicelandSteward extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '12_SSK',
            internalName: 'fix-it felix, jr._niceland steward',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[BUILDING TOGETHER] Your locations get +2 <WILLPOWER>.',
            matchTarget: (card, context) => card.isLocation() && card.owner === context.source.owner,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 2,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
