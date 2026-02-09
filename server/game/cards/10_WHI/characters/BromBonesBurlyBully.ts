import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class BromBonesBurlyBully extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '127_WHI',
            internalName: 'brom bones_burly bully',
        };
    }

    public override setupCardAbilities (registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[ROUGH AND TUMBLE] Whenever this character challenges a character with 2 <STRENGTH> or less, each opponent loses 1 lore.',
            when: {
                onAttackDeclared: (event, context) =>
                    event.attack.attacker === context.source &&
                    event.attack.targets?.some((target) => target.isCharacter() && target.getStrength() <= 2)
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore((context) => ({
                type: GainLoreType.Other,
                loreAmount: -1,
                target: context.player.opponent
            }))
        });
    }
}
