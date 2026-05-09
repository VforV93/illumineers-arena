import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { KeywordName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: Shift 4 (You may pay 4 to play this on top of one of your characters named Little John.) OKAY, BIG SHOT While this character is exerted, your characters with Bodyguard gain Resist +1 and get +1 {L}. (Damage dealt to them is reduced by 1.)

export default class LittleJohnResourcefulOutlaw extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '178_INK',
            internalName: 'little john_resourceful outlaw',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        this.addPrintedTextAbility({
            name: '[OKAY, BIG SHOT]',
            text: 'While this character is exerted, your characters with Bodyguard gain Resist +1 and get +1 <LORE>.'
        });

        registrar.addConstantAbility({
            title: '[OKAY, BIG SHOT] While this character is exerted, your characters with Bodyguard gain Resist +1.',
            hideFromPanel: true,
            condition: (context) => context.source.exerted,
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasSomeKeyword(KeywordName.Bodyguard),
            ongoingEffect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 }),
        });

        registrar.addConstantAbility({
            title: '[OKAY, BIG SHOT] While this character is exerted, your characters with Bodyguard get +1 <LORE>.',
            hideFromPanel: true,
            condition: (context) => context.source.exerted,
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.controller === context.source.controller &&
                card.hasSomeKeyword(KeywordName.Bodyguard),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({ strength: 0, willpower: 0, lore: 1, moveCost: 0, singerValue: 0 }),
        });
    }
}
