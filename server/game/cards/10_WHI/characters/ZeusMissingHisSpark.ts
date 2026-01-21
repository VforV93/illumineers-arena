import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class ZeusMissingHisSpark extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '193_WHI',
            internalName: 'zeus_missing his spark',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[I NEED MORE THUNDERBOLTS!] While there\'s a card under this character, he gets +2<STRENGTH> and +2<WILLPOWER>.',
            matchTarget: (card, context) => card.isCharacter() && card === context.source && card.hasCardUnder(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 2,
                willpower: 2,
                lore: 0,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}