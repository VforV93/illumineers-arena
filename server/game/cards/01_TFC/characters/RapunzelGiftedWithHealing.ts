import AbilityHelper from '../../../AbilityHelper';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, EventName, RelativePlayer } from '../../../core/Constants';

// rules_text: GLEAM AND GLOW When you play this character, remove up to 3 damage from one of your characters. Draw a card for each 1 damage removed this way.

export default class RapunzelGiftedWithHealing extends CharacterCard {
    protected override getImplementationId() {
        return {
            id: '18_TFC',
            internalName: 'rapunzel_gifted with healing',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[GLEAM AND GLOW] When you play this character, remove up to 3 damage from one of your characters. Draw a card for each 1 damage removed this way.',
            immediateEffect: AbilityHelper.immediateEffects.distributeHealingAmong({
                amountToDistribute: 3,
                maxPerTarget: 3,
                maxTargets: 1,
                canChooseNoTargets: true,
                canDistributeLess: true,
                controller: RelativePlayer.Self,
                cardTypeFilter: CardType.Character,
                isRemoving: true,
            }),
            ifYouDo: (ifYouDoContext) => {
                const damageHealedEvent = ifYouDoContext.events.find((e) => e.name === EventName.OnDamageHealed);
                const damageHealed = damageHealedEvent?.damageHealed ?? 0;
                return {
                    title: 'Draw a card for each 1 damage removed this way.',
                    ifYouDoCondition: () => damageHealed > 0,
                    immediateEffect: AbilityHelper.immediateEffects.draw({ amount: damageHealed }),
                };
            },
        });
    }
}
