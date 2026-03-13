import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: I'VE READ ABOUT THIS While you have a character or location in play with a card under them, this character gets +1 <LORE>.

export default class WebbyVanderquackKnowledgeSeeker extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '9_WHI',
            internalName: 'webby vanderquack_knowledge seeker',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[I\'VE READ ABOUT THIS] While you have a character or location in play with a card under them, this character gets +1 <LORE>.',
            condition: (context) => {
                const owner = context.source.owner;
                const playArea = [...owner.getPlayCharacters(), ...owner.getPlayLocations()];
                return playArea.some((card) => card.numberOfCardsUnder() > 0);
            },
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 0,
                willpower: 0,
                lore: 1,
                moveCost: 0,
                singerValue: 0
            })
        });
    }
}
