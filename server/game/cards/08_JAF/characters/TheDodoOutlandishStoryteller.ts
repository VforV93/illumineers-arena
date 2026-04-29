import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: EXTRAORDINARY SITUATION This character gets +1 {S} for each 1 damage on him.
export default class TheDodoOutlandishStoryteller extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '126_JAF',
            internalName: 'the dodo_outlandish storyteller',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[EXTRAORDINARY SITUATION] This character gets +1 <STRENGTH> for each 1 damage on him.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((card) => {
                const d = card.damage ?? 0;
                return {
                    strength: d,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0,
                };
            }),
        });
    }
}
