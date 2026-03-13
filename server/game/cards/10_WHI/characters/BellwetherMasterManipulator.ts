import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { DamageCounterType, EventName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class BellwetherMasterManipulator extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '82_WHI',
            internalName: 'bellwether_master manipulator',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[VENDETTA] When this character is challenged and banished, put 1 damage counter on each opposing character.',
            when: {
                [EventName.OnCardBanished]: (event, context) =>
                    event.card === context.source &&
                    event.isDefeatedByAttacker,
            },
            immediateEffect: AbilityHelper.immediateEffects.damageCounter((context) => ({
                type: DamageCounterType.Add,
                amount: 1,
                target: context.source.owner.opponent.getPlayCharacters(),
            })),
        });
    }
}
