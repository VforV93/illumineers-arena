import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityType, GainLoreType, KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class AladdinBarrelingThrough extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '123_WHI',
            internalName: 'aladdin_barreling through',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[ONLY THE BOLD] While there\'s a card under this character, your characters with Reckless gain "<EXERT> — Gain 1 lore."',
            condition: (context) => context.source.hasCardUnder(),
            matchTarget: (card, context) =>
                card.owner === context.source.owner &&
                card !== context.source &&
                card.isCharacter() &&
                card.hasSomeKeyword(KeywordName.Reckless),
            ongoingEffect: AbilityHelper.ongoingEffects.gainAbility({
                type: AbilityType.Effect,
                title: '[ONLY THE BOLD] <EXERT> — Gain 1 lore.',
                cost: AbilityHelper.costs.exhaustSelf(),
                immediateEffect: AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: 1 })
            })
        });
    }
}
