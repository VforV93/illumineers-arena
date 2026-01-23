import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { GainLoreType } from '../../../core/Constants';

export default class NegaduckPublicEnemyNumberOne extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '116_WSP',
            internalName: 'negaduck_public enemy number one'
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[STICKY FINGERS] Whenever this character challenges another character, each opponent loses 1 lore and you gain 1 lore.',
            when: {
                onAttackDeclared: (event, context) => event.attack.attacker.owner === context.source.owner &&
                  event.attack.attacker === context.source && event.attack.targets[0].isCharacter()
            },
            immediateEffect: AbilityHelper.immediateEffects.simultaneous([
                AbilityHelper.immediateEffects.gainLore((context) => ({ type: GainLoreType.Other, loreAmount: -1, target: context.player.opponent })),
                AbilityHelper.immediateEffects.gainLore({ type: GainLoreType.Other, loreAmount: 1 })
            ])
        });
    }
}