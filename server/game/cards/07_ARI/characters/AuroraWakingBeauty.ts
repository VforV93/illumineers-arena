import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { AbilityRestriction, EventName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';


export default class AuroraWakingBeauty extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '14_ARI',
            internalName: 'aurora_waking beauty',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[SWEET DREAMS] Whenever you remove 1 or more damage from a character, ready this character. She can\'t quest or challenge for the rest of this turn.',
            when: {
                [EventName.OnDamageHealed]: (event, context) =>
                    event.player === context.source.owner && event.damageHealed >= 1
            },
            immediateEffect: AbilityHelper.immediateEffects.sequential([
                AbilityHelper.immediateEffects.ready((context) => ({ target: [context.source] })),
                AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: [context.source],
                    effect: [
                        AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Quest }),
                        AbilityHelper.ongoingEffects.cardCannot({ cannot: AbilityRestriction.Attack })
                    ]
                }))
            ])
        });
    }
}
