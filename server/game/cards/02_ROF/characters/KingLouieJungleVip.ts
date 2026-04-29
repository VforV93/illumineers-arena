import AbilityHelper from '../../../AbilityHelper';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CharacterCard } from '../../../core/card/CharacterCard';

// rules_text: LAY IT ON THE LINE Whenever another character is banished, you may remove up to 2 damage from this character.
// flavor_text: Cool it, boy. Unwind yourself.

export default class KingLouieJungleVip extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '12_ROF',
            internalName: 'king louie_jungle vip',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[LAY IT ON THE LINE] Whenever another character is banished, you may remove up to 2 damage from this character.',
            optional: true,
            when: {
                onCardBanished: (event, context) =>
                    event.card !== context.source &&
                    event.card.isCharacter(),
            },
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong((context) => ({
                amountToDistribute: 2,
                maxPerTarget: 2,
                maxTargets: 1,
                canChooseNoTargets: true,
                canDistributeLess: true,
                cardCondition: (card) => card === context.source,
                isRemoving: true,
            })),
        });
    }
}
