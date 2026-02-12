import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class GloydOrangeboarFierceCompetitor extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '121_JAF',
            internalName: 'gloyd orangeboar_fierce competitor',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[PUMPKIN SPICE] When you play this character, each opponent loses 1 lore and you gain 1 lore.',
            immediateEffect: AbilityHelper.immediateEffects.sequential((context) => [
                AbilityHelper.immediateEffects.gainLore({
                    type: GainLoreType.Other,
                    loreAmount: -1,
                    target: context.player.opponent
                }),
                AbilityHelper.immediateEffects.gainLore({
                    type: GainLoreType.Other,
                    loreAmount: 1
                })
            ])
        });
    }
}
