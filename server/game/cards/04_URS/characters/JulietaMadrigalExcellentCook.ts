import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, RelativePlayer, WildcardRelativePlayer } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

// rules_text: SIGNATURE RECIPE When you play this character, you may remove up to 2 damage from chosen character. If you removed damage this way, you may draw a card.
export default class JulietaMadrigalExcellentCook extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '13_URS',
            internalName: 'julieta madrigal_excellent cook',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[SIGNATURE RECIPE] When you play this character, you may remove up to 2 damage from chosen character. If you removed damage this way, you may draw a card.',
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 2,
                canDistributeLess: true,
                canChooseNoTargets: true,
                controller: WildcardRelativePlayer.Any,
                cardTypeFilter: CardType.Character,
                maxTargets: 1,
                isRemoving: true,
            }),
            ifYouDo: (ifYouDoContext) => {
                const damageHealedEvent = ifYouDoContext.events.find((e) => e.name === EventName.OnDamageHealed);
                const damageHealed = damageHealedEvent?.damageHealed ?? 0;
                return {
                    title: 'If you removed damage this way, you may draw a card.',
                    ifYouDoCondition: () => damageHealed > 0,
                    immediateEffect: AbilityHelper.immediateEffects.optional({
                        title: 'Draw a card?',
                        playerChoosingOptional: RelativePlayer.Self,
                        innerSystem: AbilityHelper.immediateEffects.draw({ amount: 1 }),
                    }),
                };
            },
        });
    }
}
