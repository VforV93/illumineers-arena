// rules_text: Shift 3 Ward REFLECTIONS OF VANITY For each other character named The Queen you have in play, this character gets +1 <LORE>.

import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TheQueenFairestOfAll extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '144_SSK',
            internalName: 'the queen_fairest of all',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[REFLECTIONS OF VANITY] For each other character named The Queen you have in play, this character gets +1 <LORE>.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((_card, context) => {
                const queenCount = context.source.owner.getPlayCharacters({ condition: (c) => c.title === 'The Queen' && c !== context.source }).length;
                return {
                    strength: 0,
                    willpower: 0,
                    lore: queenCount,
                    moveCost: 0,
                    singerValue: 0
                };
            })
        });
    }
}
