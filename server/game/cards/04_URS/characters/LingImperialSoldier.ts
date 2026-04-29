import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { Subtype } from '../../../core/Constants';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: FULL OF SPIRIT Your Hero characters get +1.
// flavor_text: A good friend is handy in a fight.

export default class LingImperialSoldier extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '183_URS',
            internalName: 'ling_imperial soldier',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[FULL OF SPIRIT] Your Hero characters get +1 <STRENGTH>.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasSomeSubtype(Subtype.Hero),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
