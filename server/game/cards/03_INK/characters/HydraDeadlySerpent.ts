import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, DamageCounterType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: WATCH THE TEETH Whenever this character is dealt damage, deal that much damage to chosen opposing character.
// flavor_text: More heads are better than one.

export default class HydraDeadlySerpent extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '108_INK',
            internalName: 'hydra_deadly serpent',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[WATCH THE TEETH] Whenever this character is dealt damage, deal that much damage to chosen opposing character.',
            when: {
                onDamageDealt: (event, context) =>
                    event.card === context.source &&
                    event.amount > 0,
            },
            targetResolver: {
                cardTypeFilter: CardType.Character,
                zoneFilter: ZoneName.Character,
                controller: RelativePlayer.Opponent,
                immediateEffect: AbilityHelper.immediateEffects.damageCounter((context) => ({
                    type: DamageCounterType.Add,
                    amount: context.event.amount,
                })),
            },
        });
    }
}
