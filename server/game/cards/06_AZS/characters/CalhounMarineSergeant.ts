import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { GainLoreType } from '../../../core/Constants';
import { DefeatCardSystem } from '../../../gameSystems/DefeatCardSystem';


import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class CalhounMarineSergeant extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '191_AZS',
            internalName: 'calhoun_marine sergeant',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LEVEL UP] During your turn, whenever this character banishes another character in a challenge, gain 2 lore.',
            when: {
                onCardBanished: (event, context) =>
                    context.source.owner === context.game.actionPhaseActivePlayer && event.isDefeatedByAttacker && DefeatCardSystem.defeatSourceCard(event) === context.source && event.defeatSource.attack.targets[0]?.isCharacter()
            },
            immediateEffect: AbilityHelper.immediateEffects.gainLore({ loreAmount: 2, type: GainLoreType.Other })
        });
    }
}