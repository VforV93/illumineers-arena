import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: LET'S GET BACK TO WORK This character gets +1 <STRENGTH> and +1 <WILLPOWER> for each item you have in play.
// flavor_text: I'm not giving up on you. You don't understand this yet, but people need you.

export default class TadashiHamadaBaymaxInventor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '153_AZS',
            internalName: 'tadashi hamada_baymax inventor',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[LET\'S GET BACK TO WORK] This character gets +1 <STRENGTH> and +1 <WILLPOWER> for each item you have in play.',
            matchTarget: (card, context) => card === context.source,
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats((card) => {
                const itemCount = card.owner.getPlayItems().length;
                return {
                    strength: itemCount,
                    willpower: itemCount,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0
                };
            })
        });
    }
}
