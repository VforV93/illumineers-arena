// rules_text: Shift 4 Evasive DELIGHTFULLY WICKED Your damaged characters get +2 <STRENGTH>.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class RatiganPartyCrasher extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '123_SSK',
            internalName: 'ratigan_party crasher',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[DELIGHTFULLY WICKED] Your damaged characters get +2 <STRENGTH>.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.damage > 0,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0
            })
        });
    }
}
