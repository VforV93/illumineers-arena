import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class GenieMagicalResearcher extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '49_WSP',
            internalName: 'genie_magical researcher',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[INCREASING WISDOM] This character gets +1 <LORE> for each card under him.',
            matchTarget: (card, context) => card === context.source && card.isCharacter() && card.hasCardUnder(),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((card, context) => ({
                strength: 0,
                willpower: 0,
                lore: card.numberOfCardsUnder(),
                moveCost: 0,
                singerValue: 0
            }))
        });
    }
}